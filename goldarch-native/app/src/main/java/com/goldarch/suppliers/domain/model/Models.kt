package com.goldarch.suppliers.domain.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class Supplier(
    val id: String,
    val name: String,
    @SerialName("category_id") val categoryId: String? = null,
    @SerialName("contact_person") val contactPerson: String? = null,
    val phone: String? = null,
    val email: String? = null,
    val website: String? = null,
    val address: String? = null,
    val city: String? = null,
    val products: String? = null,
    @SerialName("catalog_title") val catalogTitle: String? = null,
    @SerialName("catalog_url") val catalogUrl: String? = null,
    val price: String? = null,
    val moq: String? = null,
    @SerialName("export_notes") val exportNotes: String? = null,
    @SerialName("logo_url") val logoUrl: String? = null,
    val verified: Boolean = false,
    val featured: Boolean = false,
    @SerialName("owner_rating") val ownerRating: Double? = null,
    @SerialName("owner_rating_notes") val ownerRatingNotes: String? = null,
    @SerialName("owner_rating_date") val ownerRatingDate: String? = null,
    @SerialName("external_rating") val externalRating: Double? = null,
    @SerialName("external_rating_count") val externalRatingCount: Int = 0,
    @SerialName("external_rating_source") val externalRatingSource: String? = null,
    @SerialName("external_rating_url") val externalRatingUrl: String? = null,
    @SerialName("external_rating_last_updated") val externalRatingLastUpdated: String? = null,
    val comments: String? = null,
    @SerialName("import_batch") val importBatch: String? = null,
    @SerialName("auto_categorized") val autoCategorized: Boolean = false,
    @SerialName("auto_categorization_confidence") val autoCategorizationConfidence: Double? = null,
    @SerialName("user_id") val userId: String? = null,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("updated_at") val updatedAt: String? = null
)

@Serializable
data class QuoteItem(
    val description: String,
    val quantity: Double,
    val unit: String,
    @SerialName("unit_price") val unitPrice: Double,
    val total: Double
)

@Serializable
data class Quote(
    val id: String,
    @SerialName("deal_id") val dealId: String,
    @SerialName("supplier_id") val supplierId: String,
    @SerialName("quote_number") val quoteNumber: String? = null,
    @SerialName("quote_date") val quoteDate: String,
    @SerialName("valid_until") val validUntil: String? = null,
    val items: List<QuoteItem>? = null,
    val subtotal: Double? = null,
    val tax: Double? = null,
    val total: Double? = null,
    val currency: String = "USD",
    @SerialName("quote_file_url") val quoteFileUrl: String? = null,
    val status: String = "pending",
    val notes: String? = null,
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
data class ProjectBomItem(
    val id: String,
    @SerialName("project_id") val projectId: String,
    @SerialName("item_name") val itemName: String,
    @SerialName("item_category") val itemCategory: String? = null,
    val description: String? = null,
    val quantity: Double? = null,
    val unit: String? = null,
    @SerialName("supplier_id") val supplierId: String? = null,
    @SerialName("unit_price") val unitPrice: Double? = null,
    @SerialName("total_price") val totalPrice: Double? = null,
    val status: String = "pending",
    @SerialName("procurement_notes") val procurementNotes: String? = null,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("updated_at") val updatedAt: String? = null
)

@Serializable
data class Profile(
    val id: String,
    val email: String,
    @SerialName("full_name") val fullName: String? = null,
    val role: String,
    @SerialName("company_name") val companyName: String? = null,
    val phone: String? = null,
    @SerialName("avatar_url") val avatarUrl: String? = null,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("updated_at") val updatedAt: String? = null
)

@Serializable
data class Project(
    val id: String,
    val name: String,
    val description: String? = null,
    val status: String = "planning",
    @SerialName("owner_id") val ownerId: String,
    val location: String? = null,
    val budget: Double? = null,
    @SerialName("start_date") val startDate: String? = null,
    @SerialName("end_date") val endDate: String? = null,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("updated_at") val updatedAt: String? = null
)

@Serializable
data class Deal(
    val id: String,
    @SerialName("supplier_id") val supplierId: String,
    @SerialName("project_id") val projectId: String? = null,
    @SerialName("owner_id") val ownerId: String,
    val title: String,
    val description: String? = null,
    val stage: String = "inquiry",
    val probability: Int? = null,
    @SerialName("estimated_value") val estimatedValue: Double? = null,
    @SerialName("quoted_value") val quotedValue: Double? = null,
    @SerialName("final_value") val finalValue: Double? = null,
    val currency: String = "USD",
    @SerialName("expected_close_date") val expectedCloseDate: String? = null,
    @SerialName("expected_delivery_date") val expectedDeliveryDate: String? = null,
    @SerialName("actual_close_date") val actualCloseDate: String? = null,
    @SerialName("actual_delivery_date") val actualDeliveryDate: String? = null,
    @SerialName("is_won") val isWon: Boolean = false,
    @SerialName("lost_reason") val lostReason: String? = null,
    @SerialName("bom_item_ids") val bomItemIds: List<String>? = null,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("updated_at") val updatedAt: String? = null
)

@Serializable
data class Category(
    val id: String,
    val name: String,
    val slug: String,
    val description: String? = null,
    @SerialName("icon_name") val iconName: String? = null,
    @SerialName("icon_type") val iconType: String? = null,
    @SerialName("icon_color") val iconColor: String? = null,
    @SerialName("display_order") val displayOrder: Int = 0,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("updated_at") val updatedAt: String? = null
)

@Serializable
data class Task(
    val id: String,
    val title: String,
    val description: String? = null,
    @SerialName("supplier_id") val supplierId: String? = null,
    @SerialName("project_id") val projectId: String? = null,
    @SerialName("deal_id") val dealId: String? = null,
    @SerialName("assigned_to") val assignedTo: String? = null,
    @SerialName("created_by") val createdBy: String? = null,
    val priority: String = "medium",
    val status: String = "pending",
    @SerialName("due_date") val dueDate: String? = null,
    @SerialName("completed_at") val completedAt: String? = null,
    @SerialName("reminder_sent") val reminderSent: Boolean = false,
    @SerialName("reminder_time") val reminderTime: String? = null,
    @SerialName("created_at") val createdAt: String? = null,
    @SerialName("updated_at") val updatedAt: String? = null
)

@Serializable
data class Activity(
    val id: String,
    @SerialName("supplier_id") val supplierId: String? = null,
    @SerialName("project_id") val projectId: String? = null,
    @SerialName("user_id") val userId: String? = null,
    @SerialName("activity_type") val activityType: String,
    val title: String,
    val description: String? = null,
    val outcome: String? = null,
    @SerialName("next_follow_up_date") val nextFollowUpDate: String? = null,
    @SerialName("attachment_urls") val attachmentUrls: List<String>? = null,
    @SerialName("created_at") val createdAt: String? = null
)
