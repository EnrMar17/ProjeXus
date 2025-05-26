package com.projexus.ProjeXus.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SupabaseStorageService {

    private final String SUPABASE_URL = "https://wxmqrexolodspxqojkgi.supabase.co";
    private final String SUPABASE_API_KEY = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4bXFyZXhvbG9kc3B4cW9qa2dpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0Mjk1NzMyOCwiZXhwIjoyMDU4NTMzMzI4fQ.tR5UK03h2WNvyTtebc66hrDtAxOcFHCFn5K8JTdB_ks";

    /**
     * Sube un archivo a un bucket específico en Supabase.
     *
     * @param archivo Archivo a subir
     * @param bucket  Nombre del bucket (ej. "convocatorias-pdf", "constancias")
     * @return URL pública del archivo subido
     */
    public String subirArchivo(MultipartFile archivo, String bucket) throws IOException, InterruptedException {
        if (archivo.isEmpty()) {
            throw new IllegalArgumentException("El archivo está vacío");
        }

        String extension = getExtension(archivo.getOriginalFilename());
        String nombreArchivo = UUID.randomUUID() + "_" + sanitizeFilename(archivo.getOriginalFilename());
        String endpoint = SUPABASE_URL + "/storage/v1/object/" + bucket + "/" + nombreArchivo;

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .header("Authorization", SUPABASE_API_KEY)
                .header("Content-Type", archivo.getContentType())
                .header("x-upsert", "true")
                .PUT(HttpRequest.BodyPublishers.ofByteArray(archivo.getBytes()))
                .build();

        HttpClient client = HttpClient.newHttpClient();
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() == 200 || response.statusCode() == 201) {
            return SUPABASE_URL + "/storage/v1/object/public/" + bucket + "/" + nombreArchivo;
        } else {
            throw new RuntimeException(
                    "Error al subir archivo a Supabase: " + response.statusCode() + " - " + response.body());
        }
    }

    public String subirDocumentoVerificacionJuez(MultipartFile archivo, Long usuarioId)
            throws IOException, InterruptedException {
        String bucket = "documentos-investigadores"; // puedes crear este bucket en Supabase si aún no existe
        String nombreArchivo = "verificacion_juez_" + usuarioId + "_" + sanitizeFilename(archivo.getOriginalFilename());
        return subirArchivoConNombre(archivo, bucket, nombreArchivo);
    }

    // Método de utilidad que reutiliza subirArchivo pero permite nombre
    // personalizado
    public String subirArchivoConNombre(MultipartFile archivo, String bucket, String nombreArchivo)
            throws IOException, InterruptedException {
        if (archivo.isEmpty()) {
            throw new IllegalArgumentException("El archivo está vacío");
        }

        String endpoint = SUPABASE_URL + "/storage/v1/object/" + bucket + "/" + nombreArchivo;

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .header("Authorization", SUPABASE_API_KEY)
                .header("Content-Type", archivo.getContentType())
                .header("x-upsert", "true")
                .PUT(HttpRequest.BodyPublishers.ofByteArray(archivo.getBytes()))
                .build();

        HttpClient client = HttpClient.newHttpClient();
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() == 200 || response.statusCode() == 201) {
            return SUPABASE_URL + "/storage/v1/object/public/" + bucket + "/" + nombreArchivo;
        } else {
            throw new RuntimeException(
                    "Error al subir archivo a Supabase: " + response.statusCode() + " - " + response.body());
        }
    }

    /**
     * Extrae la extensión del archivo (ej: pdf, png, docx)
     */
    private String getExtension(String filename) {
        if (filename != null && filename.contains(".")) {
            return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
        }
        return "";
    }

    /**
     * Limpia el nombre del archivo para evitar errores con espacios u otros
     * caracteres raros
     */
    private String sanitizeFilename(String filename) {
        return filename.replaceAll("[^a-zA-Z0-9._-]", "_");
    }
}
