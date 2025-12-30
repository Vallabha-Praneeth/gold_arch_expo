package com.goldarch.suppliers

sealed class AppDestination(val route: String) {
    data object Login : AppDestination("login")
    data object Dashboard : AppDestination("dashboard")
    data object Suppliers : AppDestination("suppliers")
    data object SupplierDetail : AppDestination("supplier/{supplierId}") {
        const val argId = "supplierId"
        fun routeWithId(id: String) = "supplier/$id"
    }
    data object Quotes : AppDestination("quotes")
    data object QuoteDetail : AppDestination("quote/{quoteId}") {
        const val argId = "quoteId"
        fun routeWithId(id: String) = "quote/$id"
    }
    data object Materials : AppDestination("materials")
    data object MaterialDetail : AppDestination("material/{materialId}") {
        const val argId = "materialId"
        fun routeWithId(id: String) = "material/$id"
    }
    data object Projects : AppDestination("projects")
    data object ProjectDetail : AppDestination("project/{projectId}") {
        const val argId = "projectId"
        fun routeWithId(id: String) = "project/$id"
    }
    data object Deals : AppDestination("deals")
    data object DealDetail : AppDestination("deal/{dealId}") {
        const val argId = "dealId"
        fun routeWithId(id: String) = "deal/$id"
    }
    data object Tasks : AppDestination("tasks")
    data object TaskDetail : AppDestination("task/{taskId}") {
        const val argId = "taskId"
        fun routeWithId(id: String) = "task/$id"
    }
    data object Activity : AppDestination("activity")
    data object ActivityDetail : AppDestination("activity/{activityId}") {
        const val argId = "activityId"
        fun routeWithId(id: String) = "activity/$id"
    }
}
