package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.Deal
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class DealDetailUiState {
    data object Loading : DealDetailUiState()
    data class Success(val deal: Deal?) : DealDetailUiState()
    data class Error(val message: String) : DealDetailUiState()
}

class DealDetailViewModel(
    private val repository: SupabaseRepository,
    private val dealId: String
) : ViewModel() {
    private val _state = MutableStateFlow<DealDetailUiState>(DealDetailUiState.Loading)
    val state: StateFlow<DealDetailUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getDeal(dealId) }
                .onSuccess { _state.value = DealDetailUiState.Success(it) }
                .onFailure { _state.value = DealDetailUiState.Error(it.message ?: "Failed to load deal") }
        }
    }
}
