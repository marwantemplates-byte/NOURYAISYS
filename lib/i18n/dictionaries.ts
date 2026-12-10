import type { Locale } from "./config";

const ar = {
  app: {
    name: "Mourys Marketing",
    tagline: "منصة تربط التجار التقليديين بالبيع أونلاين",
    description:
      "منصة للتجار التقليديين: أضف منتجاتك، ونحن نتولّى صفحة الهبوط والإعلانات والطلبيات. عمولة فقط على الطلبيات المتسلّمة.",
  },
  nav: {
    home: "الرئيسية",
    login: "دخول",
    register: "تسجيل متجر",
    dashboard: "لوحتي",
    logout: "خروج",
  },
  roles: {
    admin: "مدير المنصة",
    merchant: "تاجر",
  },
  status: {
    merchant: {
      pending: "قيد المراجعة",
      active: "مفعّل",
      suspended: "موقوف",
    },
    product: {
      draft: "مسودة",
      pending_review: "بانتظار المراجعة",
      approved: "مقبول",
      rejected: "مرفوض",
    },
  },
  home: {
    badge: "منصة التجار",
    title: "خلّي منتجك يبيع أونلاين بلا ما تحتاج خبرة",
    subtitle:
      "سجّل متجرك، أضف منتجاتك، ونحن نتولّى صفحة الهبوط والإعلانات والطلبيات. تدفع عمولة فقط على الطلبيات اللي تتسلّم.",
    ctaMerchant: "سجّل متجرك",
    ctaLogin: "دخول التجار",
    howTitle: "كيفاش تخدم",
    steps: [
      {
        title: "سجّل متجرك",
        text: "عمّر معلومات المتجر. نراجع الحساب ونفعّلوه.",
      },
      {
        title: "أضف منتجاتك",
        text: "أضف المنتج بالصور والسعر والكمية.",
      },
      {
        title: "نبيعو عليك",
        text: "نولّدو صفحة هبوط، نديرو إعلانات، ونجيبو الطلبيات.",
      },
    ],
    featuresTitle: "علاش Mourys Marketing",
    features: [
      {
        title: "صفحة هبوط لكل منتج",
        text: "صفحة سريعة على الهاتف، جاهزة للطلب عند الاستلام.",
      },
      {
        title: "إدارة الطلبيات",
        text: "كل طلبية تظهر في لوحتك بحالتها.",
      },
      {
        title: "عمولة واضحة",
        text: "ما تدفعش حتى تتسلّم الطلبية.",
      },
    ],
    footer: "كل الحقوق محفوظة.",
  },
  auth: {
    fields: {
      fullName: "الاسم الكامل",
      storeName: "اسم المتجر",
      phone: "رقم الهاتف",
      wilaya: "الولاية",
      email: "الإيميل",
      password: "كلمة السر",
      confirmPassword: "تأكيد كلمة السر",
      wilayaPlaceholder: "اختر الولاية",
    },
    login: {
      title: "دخول التجار",
      subtitle: "أدخل إيميلك وكلمة السر للوصول للوحة.",
      submit: "دخول",
      noAccount: "ما عندكش حساب؟",
      registerLink: "سجّل متجرك",
    },
    register: {
      title: "تسجيل متجر جديد",
      subtitle: "عمّر المعلومات. نراجع الحساب قبل ما يظهر للعموم.",
      submit: "إنشاء الحساب",
      haveAccount: "عندك حساب؟",
      loginLink: "دخول",
      successTitle: "تم إنشاء الحساب",
      successText: "بعثنالك إيميل التأكيد. أكّد الإيميل باش تقدر تدخل.",
    },
    forgot: {
      title: "استعادة كلمة السر",
      subtitle: "أدخل إيميلك ونبعثولك رابط تبديل كلمة السر.",
      submit: "بعث الرابط",
      sent: "إذا كان الإيميل مسجّل، راح توصلك رسالة فيها الرابط.",
      backToLogin: "رجوع للدخول",
    },
    reset: {
      title: "كلمة سر جديدة",
      subtitle: "أدخل كلمة السر الجديدة.",
      submit: "حفظ",
      success: "تبدّلت كلمة السر. تقدر تدخل.",
      invalid: "الرابط غير صالح ولا انتهى. اطلب رابط جديد.",
    },
    errors: {
      required: "عمّر كل الحقول المطلوبة.",
      invalidEmail: "الإيميل ماهوش صحيح.",
      invalidPhone: "رقم الهاتف لازم يكون 10 أرقام ويبدا بـ 0.",
      shortPassword: "كلمة السر لازم 8 أحرف على الأقل.",
      passwordMismatch: "كلمتا السر ما متطابقتاش.",
      invalidWilaya: "اختر ولاية صحيحة.",
      invalidCredentials: "الإيميل ولا كلمة السر غالطة.",
      emailNotConfirmed: "أكّد إيميلك الأول من الرسالة اللي بعثنالك.",
      alreadyRegistered: "هذا الإيميل مسجّل من قبل.",
      generic: "وقع خطأ. عاود جرّب.",
      notConfigured: "المنصة ما زالت ما مربوطةش مع قاعدة البيانات. عمّر ملف .env.local.",
      profileMissing: "الحساب ما زال ما تجهّزش. عاود الدخول ولا كلّم الأدمن.",
      forbidden: "ما عندكش صلاحية لهذه الصفحة.",
      authCallback: "رابط الدخول غير صالح ولا انتهت صلاحيته. عاود جرّب.",
    },
  },
  admin: {
    title: "لوحة الإدارة",
    nav: {
      overview: "نظرة عامة",
      merchants: "التجار",
    },
    overview: {
      title: "نظرة عامة",
      subtitle: "ملخّص سريع لنشاط المنصة.",
    },
    stats: {
      merchants: "التجار",
      pendingMerchants: "تجار قيد المراجعة",
      pendingProducts: "منتجات قيد المراجعة",
      todayOrders: "طلبيات اليوم",
      dueCommissions: "عمولات مستحقة",
    },
    merchants: {
      title: "التجار",
      subtitle: "راجع الحسابات الجديدة وفعّل ولا وقّف.",
      filterAll: "الكل",
      tableStore: "المتجر",
      tablePhone: "الهاتف",
      tableWilaya: "الولاية",
      tableStatus: "الحالة",
      tableCreatedAt: "تاريخ التسجيل",
      tableActions: "إجراءات",
      approve: "تفعيل",
      suspend: "توقيف",
      activate: "إعادة تفعيل",
      empty: "ما كان حتى تاجر.",
      updated: "تبدّلت حالة التاجر.",
    },
  },
  merchant: {
    title: "لوحة التاجر",
    nav: {
      overview: "نظرة عامة",
      profile: "ملف المتجر",
    },
    overview: {
      title: "لوحة التاجر",
      subtitle: "هنا تشوف معلومات متجرك وحالة حسابك.",
    },
    store: {
      title: "ملف المتجر",
      subtitle: "المعلومات اللي يشوفها فريق المنصة.",
      name: "اسم المتجر",
      phone: "الهاتف",
      wilaya: "الولاية",
      status: "حالة الحساب",
      commissionRate: "نسبة العمولة",
      defaultRate: "(النسبة الافتراضية)",
      pendingNotice: "حسابك قيد المراجعة. بعد التفعيل تقدر تبدأ.",
      activeNotice: "حسابك مفعّل.",
      suspendedNotice: "الحساب موقوف. كلّم الإدارة.",
    },
    profile: {
      title: "ملف المتجر",
      subtitle: "بدّل معلومات المتجر.",
      submit: "حفظ",
      saved: "تسجّلت التغييرات.",
    },
    nextSteps: {
      title: "الخطوات الجاية",
      text: "إضافة المنتجات وصفحات الهبوط والطلبيات تجي في المراحل الجاية.",
    },
  },
  common: {
    save: "حفظ",
    saving: "قاعد يسجّل...",
    cancel: "إلغاء",
    loading: "قاعد يحمّل...",
    back: "رجوع",
    email: "الإيميل",
  },
};

export type Dictionary = typeof ar;

const en: Dictionary = {
  app: {
    name: "Mourys Marketing",
    tagline: "Connecting traditional merchants to online sales",
    description:
      "A platform for traditional merchants: add your products and we handle the landing page, ads, and orders. Commission only on delivered orders.",
  },
  nav: {
    home: "Home",
    login: "Sign in",
    register: "Register",
    dashboard: "Dashboard",
    logout: "Sign out",
  },
  roles: {
    admin: "Platform admin",
    merchant: "Merchant",
  },
  status: {
    merchant: {
      pending: "Pending review",
      active: "Active",
      suspended: "Suspended",
    },
    product: {
      draft: "Draft",
      pending_review: "Pending review",
      approved: "Approved",
      rejected: "Rejected",
    },
  },
  home: {
    badge: "Merchant platform",
    title: "Sell your product online without the technical hassle",
    subtitle:
      "Register your store, add your products, and we take care of the landing page, ads, and orders. You only pay commission on delivered orders.",
    ctaMerchant: "Register your store",
    ctaLogin: "Merchant sign in",
    howTitle: "How it works",
    steps: [
      {
        title: "Register your store",
        text: "Fill in your store details. We review and activate the account.",
      },
      {
        title: "Add your products",
        text: "Add the product with photos, price, and stock.",
      },
      {
        title: "We sell for you",
        text: "We generate a landing page, run ads, and bring in orders.",
      },
    ],
    featuresTitle: "Why Mourys Marketing",
    features: [
      {
        title: "A landing page per product",
        text: "Fast mobile-first page, ready for cash-on-delivery orders.",
      },
      {
        title: "Order management",
        text: "Every order appears in your dashboard with its status.",
      },
      {
        title: "Clear commission",
        text: "You only pay once the order is delivered.",
      },
    ],
    footer: "All rights reserved.",
  },
  auth: {
    fields: {
      fullName: "Full name",
      storeName: "Store name",
      phone: "Phone number",
      wilaya: "Wilaya",
      email: "Email",
      password: "Password",
      confirmPassword: "Confirm password",
      wilayaPlaceholder: "Select a wilaya",
    },
    login: {
      title: "Merchant sign in",
      subtitle: "Enter your email and password to access your dashboard.",
      submit: "Sign in",
      noAccount: "Don't have an account?",
      registerLink: "Register your store",
    },
    register: {
      title: "Register a new store",
      subtitle: "Fill in the details. We review the account before it goes public.",
      submit: "Create account",
      haveAccount: "Already have an account?",
      loginLink: "Sign in",
      successTitle: "Account created",
      successText: "We sent you a confirmation email. Confirm it to sign in.",
    },
    forgot: {
      title: "Reset your password",
      subtitle: "Enter your email and we will send you a reset link.",
      submit: "Send link",
      sent: "If the email is registered, you will receive a message with the link.",
      backToLogin: "Back to sign in",
    },
    reset: {
      title: "New password",
      subtitle: "Enter your new password.",
      submit: "Save",
      success: "Password updated. You can sign in now.",
      invalid: "The link is invalid or expired. Request a new one.",
    },
    errors: {
      required: "Fill in all required fields.",
      invalidEmail: "That email is not valid.",
      invalidPhone: "The phone number must be 10 digits and start with 0.",
      shortPassword: "Password must be at least 8 characters.",
      passwordMismatch: "The passwords do not match.",
      invalidWilaya: "Select a valid wilaya.",
      invalidCredentials: "Wrong email or password.",
      emailNotConfirmed: "Confirm your email first using the message we sent.",
      alreadyRegistered: "This email is already registered.",
      generic: "Something went wrong. Try again.",
      notConfigured: "The platform is not connected to the database yet. Fill in .env.local.",
      profileMissing: "Your account is not set up yet. Sign in again or contact the admin.",
      forbidden: "You do not have access to this page.",
      authCallback: "The sign-in link is invalid or expired. Try again.",
    },
  },
  admin: {
    title: "Admin dashboard",
    nav: {
      overview: "Overview",
      merchants: "Merchants",
    },
    overview: {
      title: "Overview",
      subtitle: "A quick summary of platform activity.",
    },
    stats: {
      merchants: "Merchants",
      pendingMerchants: "Merchants pending review",
      pendingProducts: "Products pending review",
      todayOrders: "Orders today",
      dueCommissions: "Due commissions",
    },
    merchants: {
      title: "Merchants",
      subtitle: "Review new accounts and activate or suspend them.",
      filterAll: "All",
      tableStore: "Store",
      tablePhone: "Phone",
      tableWilaya: "Wilaya",
      tableStatus: "Status",
      tableCreatedAt: "Registered",
      tableActions: "Actions",
      approve: "Activate",
      suspend: "Suspend",
      activate: "Reactivate",
      empty: "No merchants yet.",
      updated: "Merchant status updated.",
    },
  },
  merchant: {
    title: "Merchant dashboard",
    nav: {
      overview: "Overview",
      profile: "Store profile",
    },
    overview: {
      title: "Merchant dashboard",
      subtitle: "Your store details and account status.",
    },
    store: {
      title: "Store profile",
      subtitle: "The information the platform team sees.",
      name: "Store name",
      phone: "Phone",
      wilaya: "Wilaya",
      status: "Account status",
      commissionRate: "Commission rate",
      defaultRate: "(default rate)",
      pendingNotice: "Your account is under review. You can start once it is activated.",
      activeNotice: "Your account is active.",
      suspendedNotice: "Your account is suspended. Contact the admin.",
    },
    profile: {
      title: "Store profile",
      subtitle: "Update your store details.",
      submit: "Save",
      saved: "Your changes were saved.",
    },
    nextSteps: {
      title: "Next steps",
      text: "Products, landing pages, and orders arrive in the next milestones.",
    },
  },
  common: {
    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    loading: "Loading...",
    back: "Back",
    email: "Email",
  },
};

export const dictionaries: Record<Locale, Dictionary> = { ar, en };
