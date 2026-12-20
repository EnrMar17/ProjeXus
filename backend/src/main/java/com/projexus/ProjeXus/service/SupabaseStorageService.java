package com.projexus.ProjeXus.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.UUID;

@Service
public class SupabaseStorageService {

    private final String SUPABASE_URL;
    private final String SUPABASE_API_KEY;

    public SupabaseStorageService(@Value("${supabase.url}") String supabaseUrl,
                                  @Value("${supabase.key}") String serviceKey) {
        this.SUPABASE_URL = supabaseUrl;
        this.SUPABASE_API_KEY = "Bearer " + serviceKey;
    }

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
