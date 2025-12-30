package com.goldarch.suppliers.data.api

import com.goldarch.suppliers.domain.model.AuthResponse
import retrofit2.http.Field
import retrofit2.http.FormUrlEncoded
import retrofit2.http.POST

interface AuthService {
    @FormUrlEncoded
    @POST("token")
    suspend fun signInWithPassword(
        @Field("grant_type") grantType: String = "password",
        @Field("email") email: String,
        @Field("password") password: String
    ): AuthResponse

    @FormUrlEncoded
    @POST("token")
    suspend fun refreshWithRefreshToken(
        @Field("grant_type") grantType: String = "refresh_token",
        @Field("refresh_token") refreshToken: String
    ): AuthResponse
}
