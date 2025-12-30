package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.Supplier
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class SuppliersUiState {
    data object Loading : SuppliersUiState()
    data class Success(val suppliers: List<Supplier>) : SuppliersUiState()
    data class Error(val message: String) : SuppliersUiState()
}

class SuppliersViewModel(private val repository: SupabaseRepository) : ViewModel() {
    private val _state = MutableStateFlow<SuppliersUiState>(SuppliersUiState.Loading)
    val state: StateFlow<SuppliersUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getSuppliers() }
                .onSuccess { _state.value = SuppliersUiState.Success(it) }
                .onFailure { _state.value = SuppliersUiState.Error(it.message ?: "Failed to load suppliers") }
        }
    }
}
