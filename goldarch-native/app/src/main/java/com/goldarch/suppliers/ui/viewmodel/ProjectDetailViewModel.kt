package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.Project
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class ProjectDetailUiState {
    data object Loading : ProjectDetailUiState()
    data class Success(val project: Project?) : ProjectDetailUiState()
    data class Error(val message: String) : ProjectDetailUiState()
}

class ProjectDetailViewModel(
    private val repository: SupabaseRepository,
    private val projectId: String
) : ViewModel() {
    private val _state = MutableStateFlow<ProjectDetailUiState>(ProjectDetailUiState.Loading)
    val state: StateFlow<ProjectDetailUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getProject(projectId) }
                .onSuccess { _state.value = ProjectDetailUiState.Success(it) }
                .onFailure { _state.value = ProjectDetailUiState.Error(it.message ?: "Failed to load project") }
        }
    }
}
