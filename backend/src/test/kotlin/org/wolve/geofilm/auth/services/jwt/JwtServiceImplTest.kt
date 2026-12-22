package org.wolve.geofilm.auth.services.jwt

import com.auth0.jwt.JWT
import com.auth0.jwt.algorithms.Algorithm
import com.auth0.jwt.exceptions.JWTVerificationException
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertThrows
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test
import org.wolve.geofilm.config.auth.JwtConfig
import org.wolve.geofilm.users.models.Usuario
import java.util.Date

class JwtServiceImplTest {

    private fun servicio(caducaEn: Long = 3600) = JwtServiceImpl(JwtConfig().apply {
        secret = "secreto-solo-para-pruebas"
        expiration = caducaEn
    })

    private val usuario = Usuario(email = "ana@example.com")

    @Test
    fun aceptaSuPropioToken() {
        val token = servicio().generateToken(usuario)
        assertEquals("ana@example.com", servicio().extractUserName(token))
        assertTrue(servicio().isTokenValid(token, usuario))
    }

    @Test
    fun rechazaTokenFirmadoConOtraClave() {
        val falso = JWT.create().withSubject(usuario.email)
            .withExpiresAt(Date(System.currentTimeMillis() + 60_000)).sign(Algorithm.HMAC512("otra-clave"))
        assertThrows(JWTVerificationException::class.java) { servicio().extractUserName(falso) }
    }

    @Test
    fun rechazaTokenSinFirma() {
        val falso = JWT.create().withSubject(usuario.email)
            .withExpiresAt(Date(System.currentTimeMillis() + 60_000)).sign(Algorithm.none())
        assertThrows(JWTVerificationException::class.java) { servicio().extractUserName(falso) }
    }

    @Test
    fun rechazaTokenCaducado() {
        val viejo = servicio(caducaEn = -10).generateToken(usuario)
        assertThrows(JWTVerificationException::class.java) { servicio().extractUserName(viejo) }
    }
}
