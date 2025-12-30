package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.Deal
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class DealsUiState {
    data object Loading : DealsUiState()
    data class Success(val deals: List<Deal>) : DealsUiState()
    data class Error(val message: String) : DealsUiState()
}

class DealsViewModel(private val repository: SupabaseRepository) : ViewModel() {
    private val _state = MutableStateFlow<DealsUiState>(DealsUiState.Loading)
    val state: StateFlow<DealsUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getDeals() }
                .onSuccess { _state.value = DealsUiState.Success(it) }
                .onFailure { _state.value = DealsUiState.Error(it.message ?: "Failed to load deals") }
        }
    }
}
