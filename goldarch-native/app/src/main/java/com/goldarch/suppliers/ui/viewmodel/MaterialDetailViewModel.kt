package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.ProjectBomItem
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class MaterialDetailUiState {
    data object Loading : MaterialDetailUiState()
    data class Success(val item: ProjectBomItem?) : MaterialDetailUiState()
    data class Error(val message: String) : MaterialDetailUiState()
}

class MaterialDetailViewModel(
    private val repository: SupabaseRepository,
    private val materialId: String
) : ViewModel() {
    private val _state = MutableStateFlow<MaterialDetailUiState>(MaterialDetailUiState.Loading)
    val state: StateFlow<MaterialDetailUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getMaterial(materialId) }
                .onSuccess { _state.value = MaterialDetailUiState.Success(it) }
                .onFailure { _state.value = MaterialDetailUiState.Error(it.message ?: "Failed to load material") }
        }
    }
}
