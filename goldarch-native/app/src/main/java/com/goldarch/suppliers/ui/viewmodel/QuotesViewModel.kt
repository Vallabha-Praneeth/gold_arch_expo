package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.Quote
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class QuotesUiState {
    data object Loading : QuotesUiState()
    data class Success(val quotes: List<Quote>) : QuotesUiState()
    data class Error(val message: String) : QuotesUiState()
}

class QuotesViewModel(private val repository: SupabaseRepository) : ViewModel() {
    private val _state = MutableStateFlow<QuotesUiState>(QuotesUiState.Loading)
    val state: StateFlow<QuotesUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getQuotes() }
                .onSuccess { _state.value = QuotesUiState.Success(it) }
                .onFailure { _state.value = QuotesUiState.Error(it.message ?: "Failed to load quotes") }
        }
    }
}
