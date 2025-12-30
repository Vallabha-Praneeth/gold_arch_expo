package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.Supplier
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class SupplierDetailUiState {
    data object Loading : SupplierDetailUiState()
    data class Success(val supplier: Supplier?) : SupplierDetailUiState()
    data class Error(val message: String) : SupplierDetailUiState()
}

class SupplierDetailViewModel(
    private val repository: SupabaseRepository,
    private val supplierId: String
) : ViewModel() {
    private val _state = MutableStateFlow<SupplierDetailUiState>(SupplierDetailUiState.Loading)
    val state: StateFlow<SupplierDetailUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getSupplier(supplierId) }
                .onSuccess { _state.value = SupplierDetailUiState.Success(it) }
                .onFailure { _state.value = SupplierDetailUiState.Error(it.message ?: "Failed to load supplier") }
        }
    }
}
