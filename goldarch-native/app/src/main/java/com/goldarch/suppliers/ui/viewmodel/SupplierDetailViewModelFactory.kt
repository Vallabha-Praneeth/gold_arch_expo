package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.goldarch.suppliers.domain.repository.SupabaseRepository

class SupplierDetailViewModelFactory(
    private val repository: SupabaseRepository,
    private val supplierId: String
) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(SupplierDetailViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return SupplierDetailViewModel(repository, supplierId) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}
