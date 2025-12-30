package com.goldarch.suppliers.data.api

import android.content.Context
import com.goldarch.suppliers.R
import kotlinx.serialization.json.Json
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import okhttp3.Request
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import okhttp3.MediaType.Companion.toMediaType

class AuthClient(context: Context) {
    private val json = Json { ignoreUnknownKeys = true }
    private val baseUrl = context.getString(R.string.supabase_url) + "/auth/v1/"
    private val anonKey = context.getString(R.string.supabase_anon_key)

    private val authInterceptor = Interceptor { chain ->
        val request: Request = chain.request().newBuilder()
            .addHeader("apikey", anonKey)
            .addHeader("Content-Type", "application/x-www-form-urlencoded")
            .build()
        chain.proceed(request)
    }

    private val httpClient = OkHttpClient.Builder()
        .addInterceptor(authInterceptor)
        .build()

    private val retrofit = Retrofit.Builder()
        .baseUrl(baseUrl)
        .client(httpClient)
        .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
        .build()

    fun createService(): AuthService = retrofit.create(AuthService::class.java)
}
