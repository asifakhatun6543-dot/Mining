import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'package:webview_flutter/webview_flutter.dart';
import 'file_service.dart';
import 'pdf_editor_server.dart';

class SharedConversionResult {
  final File file;
  final String engine;
  final String integrityNotice;

  const SharedConversionResult({
    required this.file,
    required this.engine,
    required this.integrityNotice,
  });
}

/// Runs the shared JavaScript `conversion-engine.js` inside a headless WebView
/// served by `PdfEditorServer`, unifying Android offline conversion with the website.
class WebConversionBridge {
  WebConversionBridge._();
  static final WebConversionBridge instance = WebConversionBridge._();

  Future<SharedConversionResult> convert({
    required String direction,
    required File inputFile,
    required String outputFileName,
    Map<String, dynamic> options = const {},
    Duration timeout = const Duration(seconds: 90),
  }) async {
    final server = PdfEditorServer();
    final completer = Completer<SharedConversionResult>();
    Uint8List? savedBytes;
    bool ready = false;

    final port = await server.start(
      pdfFile: inputFile,
      onExport: (filename, bytes) {
        savedBytes = bytes;
      },
    );

    final controller = WebViewController();
    controller
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..addJavaScriptChannel(
        'FlutterBridge',
        onMessageReceived: (JavaScriptMessage msg) async {
          try {
            final data = jsonDecode(msg.message) as Map<String, dynamic>;
            final type = data['type'] as String?;
            if (type == 'converterReady' && !ready) {
              ready = true;
              final inputName = inputFile.path.split(Platform.isWindows ? r'\' : '/').last;
              final optsJson = jsonEncode(options);
              await controller.runJavaScript(
                'window.runConversionJob(${jsonEncode(direction)}, ${jsonEncode(inputName)}, ${jsonEncode(outputFileName)}, $optsJson);',
              );
            } else if (type == 'conversionDone') {
              if (savedBytes == null || savedBytes!.isEmpty) {
                if (!completer.isCompleted) {
                  completer.completeError(Exception('Shared conversion returned empty bytes.'));
                }
                return;
              }
              final outPath = await FileService.instance.getTempFilePath(outputFileName);
              final outFile = File(outPath);
              await outFile.writeAsBytes(savedBytes!, flush: true);
              if (!completer.isCompleted) {
                completer.complete(
                  SharedConversionResult(
                    file: outFile,
                    engine: (data['engine'] as String?) ?? 'shared-js-conversion-engine',
                    integrityNotice: (data['integrityNotice'] as String?) ??
                        'Converted files are reconstructed editable copies, not authenticated originals.',
                  ),
                );
              }
            } else if (type == 'conversionError') {
              if (!completer.isCompleted) {
                completer.completeError(
                  Exception((data['error'] as String?) ?? 'Shared JS conversion failed.'),
                );
              }
            }
          } catch (e) {
            if (!completer.isCompleted) {
              completer.completeError(e);
            }
          }
        },
      )
      ..loadRequest(Uri.parse('http://127.0.0.1:$port/convert.html'));

    try {
      return await completer.future.timeout(timeout);
    } finally {
      await server.stop();
    }
  }
}
