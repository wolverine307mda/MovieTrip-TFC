package org.wolve.geofilm.utils.storage.images

import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import org.springframework.web.multipart.MultipartFile
import java.nio.file.Files
import java.nio.file.Path
import java.nio.file.Paths
import java.nio.file.StandardCopyOption

/**
 * Almacenamiento de imágenes en disco local (sustituye a Firebase Storage).
 * Se sirven bajo la ruta /files (ver LocalStorageConfig). Se mantiene el nombre de la clase
 * para no tocar los servicios que la usan.
 */
@Service
class FirebaseStorageService(
    @Value("\${storage.dir:./data/uploads}") dir: String
) {
    private val root: Path = Paths.get(dir).toAbsolutePath().normalize()

    init {
        Files.createDirectories(root)
    }

    private fun resolveSafe(relative: String): Path {
        val p = root.resolve(relative).normalize()
        require(p.startsWith(root)) { "Ruta no permitida" }
        return p
    }

    fun uploadImage(file: MultipartFile, folder: String, filename: String? = null): String {
        val safeName = (filename ?: file.originalFilename ?: "imagen.jpg")
            .replace(Regex("[^A-Za-z0-9._-]"), "_")
        val relative = "$folder/$safeName"
        val target = resolveSafe(relative)
        Files.createDirectories(target.parent)
        file.inputStream.use { Files.copy(it, target, StandardCopyOption.REPLACE_EXISTING) }
        return "/files/$relative"
    }

    fun deleteImage(filePath: String): Boolean {
        val deleted = Files.deleteIfExists(resolveSafe(filePath))
        if (!deleted) {
            throw IllegalArgumentException("La imagen '$filePath' no está alojada en este servidor.")
        }
        return true
    }
}