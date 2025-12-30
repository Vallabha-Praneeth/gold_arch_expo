package com.goldarch.suppliers.data.api

import com.goldarch.suppliers.data.session.SessionStore
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.runBlocking

class AuthTokenRefresher(
    private val service: AuthService,
    private val sessionStore: SessionStore
) {
    fun refreshBlocking(): String? = runBlocking {
        val refreshToken = sessionStore.refreshTokenFlow.firstOrNull() ?: return@runBlocking null
        runCatching { service.refreshWithRefreshToken(refreshToken = refreshToken) }
            .onSuccess { sessionStore.saveSession(it.accessToken, it.refreshToken) }
            .getOrNull()
            ?.accessToken
    }
}
