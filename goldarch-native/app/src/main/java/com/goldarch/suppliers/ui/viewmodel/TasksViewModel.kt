package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.Task
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class TasksUiState {
    data object Loading : TasksUiState()
    data class Success(val tasks: List<Task>) : TasksUiState()
    data class Error(val message: String) : TasksUiState()
}

class TasksViewModel(private val repository: SupabaseRepository) : ViewModel() {
    private val _state = MutableStateFlow<TasksUiState>(TasksUiState.Loading)
    val state: StateFlow<TasksUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getTasks() }
                .onSuccess { _state.value = TasksUiState.Success(it) }
                .onFailure { _state.value = TasksUiState.Error(it.message ?: "Failed to load tasks") }
        }
    }
}
