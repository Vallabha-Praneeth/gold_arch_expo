.class public final synthetic Lexpo/modules/imagepicker/ImagePickerUtilsKt$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "D8$$SyntheticClass"

# interfaces
.implements Lkotlin/jvm/functions/Function0;


# instance fields
.field public final synthetic f$0:Ljava/io/File;

.field public final synthetic f$1:Landroid/net/Uri;

.field public final synthetic f$2:Landroid/content/ContentResolver;


# direct methods
.method public synthetic constructor <init>(Ljava/io/File;Landroid/net/Uri;Landroid/content/ContentResolver;)V
    .locals 0

    .line 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lexpo/modules/imagepicker/ImagePickerUtilsKt$$ExternalSyntheticLambda0;->f$0:Ljava/io/File;

    iput-object p2, p0, Lexpo/modules/imagepicker/ImagePickerUtilsKt$$ExternalSyntheticLambda0;->f$1:Landroid/net/Uri;

    iput-object p3, p0, Lexpo/modules/imagepicker/ImagePickerUtilsKt$$ExternalSyntheticLambda0;->f$2:Landroid/content/ContentResolver;

    return-void
.end method


# virtual methods
.method public final invoke()Ljava/lang/Object;
    .locals 3

    .line 0
    iget-object v0, p0, Lexpo/modules/imagepicker/ImagePickerUtilsKt$$ExternalSyntheticLambda0;->f$0:Ljava/io/File;

    iget-object v1, p0, Lexpo/modules/imagepicker/ImagePickerUtilsKt$$ExternalSyntheticLambda0;->f$1:Landroid/net/Uri;

    iget-object v2, p0, Lexpo/modules/imagepicker/ImagePickerUtilsKt$$ExternalSyntheticLambda0;->f$2:Landroid/content/ContentResolver;

    invoke-static {v0, v1, v2}, Lexpo/modules/imagepicker/ImagePickerUtilsKt;->$r8$lambda$ST0mFcOuearp5FTkiHxkkqkGUus(Ljava/io/File;Landroid/net/Uri;Landroid/content/ContentResolver;)Lkotlin/Unit;

    move-result-object v0

    return-object v0
.end method
