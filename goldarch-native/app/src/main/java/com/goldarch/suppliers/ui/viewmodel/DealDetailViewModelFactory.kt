package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.goldarch.suppliers.domain.repository.SupabaseRepository

class DealDetailViewModelFactory(
    private val repository: SupabaseRepository,
    private val dealId: String
) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(DealDetailViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return DealDetailViewModel(repository, dealId) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}
