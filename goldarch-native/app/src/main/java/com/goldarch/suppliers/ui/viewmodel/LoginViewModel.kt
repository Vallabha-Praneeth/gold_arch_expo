package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.data.session.SessionStore
import com.goldarch.suppliers.domain.repository.AuthRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class LoginUiState {
    data object Idle : LoginUiState()
    data object Loading : LoginUiState()
    data class Success(val accessToken: String) : LoginUiState()
    data class Error(val message: String) : LoginUiState()
}

class LoginViewModel(
    private val repository: AuthRepository,
    private val sessionStore: SessionStore
) : ViewModel() {
    private val _state = MutableStateFlow<LoginUiState>(LoginUiState.Idle)
    val state: StateFlow<LoginUiState> = _state

    fun signIn(email: String, password: String) {
        _state.value = LoginUiState.Loading
        viewModelScope.launch {
            runCatching { repository.signInWithPassword(email, password) }
                .onSuccess {
                    sessionStore.saveSession(it.accessToken, it.refreshToken)
                    _state.value = LoginUiState.Success(it.accessToken)
                }
                .onFailure { _state.value = LoginUiState.Error(it.message ?: "Sign-in failed") }
        }
    }
}
