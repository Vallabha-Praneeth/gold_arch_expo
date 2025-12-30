package com.goldarch.suppliers.data.api

import android.content.Context
import com.goldarch.suppliers.R
import kotlinx.serialization.json.Json
import com.goldarch.suppliers.data.session.SessionStore
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.runBlocking
import okhttp3.Authenticator
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.Route
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import okhttp3.MediaType.Companion.toMediaType

class SupabaseClient(
    context: Context,
    private val sessionStore: SessionStore
) {
    private val json = Json { ignoreUnknownKeys = true }
    private val baseUrl = context.getString(R.string.supabase_rest_url)
    private val anonKey = context.getString(R.string.supabase_anon_key)

    private val authInterceptor = Interceptor { chain ->
        val accessToken = runBlocking { sessionStore.accessTokenFlow.firstOrNull() }
        val bearer = accessToken ?: anonKey
        val request: Request = chain.request().newBuilder()
            .addHeader("apikey", anonKey)
            .addHeader("Authorization", "Bearer $bearer")
            .addHeader("Content-Type", "application/json")
            .build()
        chain.proceed(request)
    }

    private val authService = AuthClient(context).createService()
    private val tokenRefresher = AuthTokenRefresher(authService, sessionStore)

    private val authenticator = Authenticator { _: Route?, response: Response ->
        if (responseCount(response) >= 2) return@Authenticator null
        val newToken = tokenRefresher.refreshBlocking() ?: return@Authenticator null
        response.request.newBuilder()
            .header("Authorization", "Bearer $newToken")
            .build()
    }

    private val httpClient = OkHttpClient.Builder()
        .addInterceptor(authInterceptor)
        .authenticator(authenticator)
        .build()

    private val retrofit = Retrofit.Builder()
        .baseUrl(baseUrl)
        .client(httpClient)
        .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
        .build()

    fun createService(): SupabaseService = retrofit.create(SupabaseService::class.java)

    private fun responseCount(response: Response): Int {
        var result = 1
        var prior = response.priorResponse
        while (prior != null) {
            result++
            prior = prior.priorResponse
        }
        return result
    }
}
