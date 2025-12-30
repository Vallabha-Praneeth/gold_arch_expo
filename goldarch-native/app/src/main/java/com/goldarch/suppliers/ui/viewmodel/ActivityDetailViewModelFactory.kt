package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.goldarch.suppliers.domain.repository.SupabaseRepository

class ActivityDetailViewModelFactory(
    private val repository: SupabaseRepository,
    private val activityId: String
) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(ActivityDetailViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return ActivityDetailViewModel(repository, activityId) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}
