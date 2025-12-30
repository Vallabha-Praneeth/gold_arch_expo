package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.ProjectBomItem
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class MaterialsUiState {
    data object Loading : MaterialsUiState()
    data class Success(val items: List<ProjectBomItem>) : MaterialsUiState()
    data class Error(val message: String) : MaterialsUiState()
}

class MaterialsViewModel(private val repository: SupabaseRepository) : ViewModel() {
    private val _state = MutableStateFlow<MaterialsUiState>(MaterialsUiState.Loading)
    val state: StateFlow<MaterialsUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getMaterials() }
                .onSuccess { _state.value = MaterialsUiState.Success(it) }
                .onFailure { _state.value = MaterialsUiState.Error(it.message ?: "Failed to load materials") }
        }
    }
}
