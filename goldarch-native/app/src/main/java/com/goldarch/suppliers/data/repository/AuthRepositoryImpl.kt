package com.goldarch.suppliers.data.repository

import com.goldarch.suppliers.data.api.AuthService
import com.goldarch.suppliers.domain.model.AuthResponse
import com.goldarch.suppliers.domain.repository.AuthRepository

class AuthRepositoryImpl(private val service: AuthService) : AuthRepository {
    override suspend fun signInWithPassword(email: String, password: String): AuthResponse {
        return service.signInWithPassword(email = email, password = password)
    }

    override suspend fun refreshSession(refreshToken: String): AuthResponse {
        return service.refreshWithRefreshToken(refreshToken = refreshToken)
    }
}
