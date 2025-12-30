package com.goldarch.suppliers.domain.repository

import com.goldarch.suppliers.domain.model.AuthResponse

interface AuthRepository {
    suspend fun signInWithPassword(email: String, password: String): AuthResponse
    suspend fun refreshSession(refreshToken: String): AuthResponse
}
