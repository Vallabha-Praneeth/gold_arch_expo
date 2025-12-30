package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.goldarch.suppliers.data.session.SessionStore
import com.goldarch.suppliers.domain.repository.AuthRepository

class LoginViewModelFactory(
    private val repository: AuthRepository,
    private val sessionStore: SessionStore
) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(LoginViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return LoginViewModel(repository, sessionStore) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}
