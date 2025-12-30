package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.Quote
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class QuoteDetailUiState {
    data object Loading : QuoteDetailUiState()
    data class Success(val quote: Quote?) : QuoteDetailUiState()
    data class Error(val message: String) : QuoteDetailUiState()
}

class QuoteDetailViewModel(
    private val repository: SupabaseRepository,
    private val quoteId: String
) : ViewModel() {
    private val _state = MutableStateFlow<QuoteDetailUiState>(QuoteDetailUiState.Loading)
    val state: StateFlow<QuoteDetailUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getQuote(quoteId) }
                .onSuccess { _state.value = QuoteDetailUiState.Success(it) }
                .onFailure { _state.value = QuoteDetailUiState.Error(it.message ?: "Failed to load quote") }
        }
    }
}
