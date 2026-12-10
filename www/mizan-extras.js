// ============================================================================
// Mizan Wealth — Extras: Full i18n (EN / AR / UR + RTL), WebCrypto & WebAuthn,
// Sample Data, Exchange Rate History, & Arabic/English GCC Bank SMS Parser
// ============================================================================
(function () {
  const TRANSLATIONS = {
    en: {
      // Navigation & Shell
      nav_overview: 'Overview',
      nav_accounts: 'Accounts',
      nav_invest: 'Investments',
      nav_reports: 'Reports',
      btn_quick_add: 'Quick Add',
      btn_settings: 'Settings',
      btn_hide: 'Hide',
      btn_show: 'Show',
      btn_close: 'Close',
      btn_save: 'Save',
      btn_cancel: 'Cancel',
      btn_done: 'Done',
      btn_back: 'Back',
      btn_next: 'Next',
      btn_refresh: 'Refresh',
      btn_export: 'Export',
      btn_filter: 'Filter',
      btn_edit: 'Edit',
      btn_delete: 'Delete',
      btn_add: 'Add',
      btn_confirm: 'Confirm',
      btn_discard: 'Discard',

      // Demo Banner & Hero
      demo_banner_text: 'Sample data active — explore freely',
      demo_banner_clear: 'Clear & Start Fresh',
      hero_available: 'Available Balance',
      hero_spent: 'Spent',
      hero_days_left: 'Days to Payday',
      hero_safe_per_day: 'Safe to spend',
      hero_per_day: '/ day',
      pay_period: 'Pay period',

      // Overview Subtabs & Empty State
      tab_transactions: 'Recent',
      tab_budget: 'Budget & Bills',
      recent_expenses: 'Recent Expenses',
      ph_search: 'Search expenses...',
      all_pay_periods: 'All Pay Periods',
      all_accounts: 'All Accounts',
      all_members: 'All Members',
      empty_title: 'Ready to track your money',
      empty_sub: 'Add your salary or try sample data to explore everything in seconds.',
      empty_btn_salary: 'Add your salary',
      empty_btn_demo: 'Try sample data',
      empty_btn_tour: '30-sec Tour',
      upcoming_bills: 'Upcoming Bills',
      sms_review_banner: 'SMS Review Queue',

      // Budget & Bills Overview Subpanel
      pay_period_budget: 'Pay Period Budget',
      pay_period_sub: 'Runs from one payday to the next',
      category_budgets_title: 'Category Budgets',
      category_budgets_sub: 'Set monthly limits per category',
      written_insights_title: 'Smart Insights',
      end_of_period_btn: 'Period Summary',
      earned_this_period: 'Earned This Period',
      savings_account: 'Savings Account',
      credit_card_due: 'Credit Card Due',
      investments_label: 'Investments',
      home_account: 'Home Account',
      card_bill: 'Card Bill',
      savings_goals: 'Savings Goals',
      progress_label: 'Progress',
      salary_account: 'Salary Account',
      credit_card: 'Credit Card',

      // Accounts Tab (4 clean sub-tabs)
      accounts_subtitle: 'Consistent balances across Salary, Savings, Credit Card & More',
      subtab_salary_savings: 'Salary & Savings',
      subtab_bills: 'Bills',
      subtab_goals: 'Goals',
      subtab_more: 'More',
      savings_account_balance: 'Savings Account Balance',
      where_salary_went: 'Where Your Salary Went',
      total_income: 'Total Income',
      salary_expenses: 'Salary Account Expenses',
      cc_bills_paid: 'Credit Card Bills Paid',
      moved_to_savings: 'Moved to Savings Account',
      gold_metals: 'Gold & Metals',
      stocks_assets: 'Stocks & Assets',
      sent_home: 'Sent to Home Account',
      salary_left: 'Salary Account Left',
      income_history: 'Income History',
      savings_history: 'Savings History',
      unpaid_cc_balance: 'Unpaid Credit Card Balance',
      pay_card: 'Pay Card',
      card_payment_history: 'Card Payment History',
      recurring_bills_title: 'Recurring Bills & Reminders',
      recurring_bills_sub: 'Track rent, card due dates, and school fees. Export .ics calendar alerts.',
      enable_alerts: 'Enable Alerts',
      save_recurring_bill: 'Save Recurring Bill',
      savings_goals_sub: 'Set targets for an emergency fund, travel, or big purchases.',
      add_goal: 'Add Goal',
      more_tools_title: 'Import & Household Tools',
      csv_import_btn: 'Import Bank CSV',
      spouse_merge_btn: 'Merge Partner File',
      remit_insights_title: 'Exchange Rate Insights (30 Days)',
      mid_market_rate: 'Mid-Market Rate',
      exchange_house_rate: 'Exchange House Rate',
      transfers_sent_home: 'Transfers Sent Home',
      money_lent_title: 'Money Lent to Others',
      money_borrowed_title: 'Money Borrowed (Loans Owed)',

      // Investments Tab
      live_portfolio: 'Live Portfolio',
      edit_rates: 'Edit Rates',
      total_portfolio_value: 'Total Portfolio Value',
      subtab_markets: 'Markets',
      subtab_metals: 'Gold & Metals',
      subtab_property: 'Property',
      subtab_activity: 'Activity',
      investment_cash: 'Investment Cash',
      buy_sell_history: 'Buy & Sell History',
      sold_market_assets: 'Sold Market Assets',
      sold_metals: 'Sold Metals',

      // Reports & Zakat Tab
      reports_subtitle: 'Insights, Charts, Net Worth & Zakat',
      subtab_spending: 'Spending & Charts',
      subtab_networth: 'Net Worth',
      subtab_zakat: 'Zakat',
      mode_pay_period: 'Pay Period',
      mode_year: 'Year',
      mode_all_time: 'All Time',
      mom_chart_title: 'Month-over-Month (Earned vs Spent)',
      mom_chart_sub: 'Compares your last 5 pay periods side by side',
      spending_by_category: 'Spending by Category',
      how_you_paid: 'How You Paid',
      top_repeat_items: 'Top Repeat Items',
      total_net_worth: 'Total Net Worth',
      income_sources: 'Income Sources',
      year_by_year_history: 'Year-by-Year History',
      zakat_calculator: 'Zakat Calculator',
      zakat_calculate: 'Calculate',
      zakat_nisab_choice: 'Nisab Standard',
      zakat_nisab_auto: 'Auto (by Madhhab)',
      zakat_nisab_silver: 'Silver (612.36g)',
      zakat_nisab_gold: 'Gold (87.48g)',
      zakat_jewelry_toggle: '22K/18K gold is personal-use jewelry',
      zakat_verification: 'Step-by-Step Calculation Verification',
      zakat_schedule: 'Yearly Zakat Schedule (every 354 days)',
      zakat_mark_paid: 'Mark Zakat Paid',

      // Quick Add & Modals
      quick_add_title: 'Quick Add',
      qa_expense: 'Add Expense',
      qa_expense_sub: '3 taps: amount, category, save',
      qa_income: 'Add Income',
      qa_income_sub: 'Salary, bonus, or extra cash',
      qa_savings: 'Add Savings',
      qa_savings_sub: 'Move to Savings Account',
      qa_bill: 'Add Recurring Bill',
      qa_bill_sub: 'Rent, card due date, school fees',
      qa_pay_cc: 'Pay Credit Card',
      qa_pay_cc_sub: 'Clear card balance from salary or savings',
      qa_remit: 'Send Money Home',
      qa_remit_sub: 'Log transfer to Home Account',
      qa_sms: 'Paste or Review Bank SMS',
      qa_sms_sub: 'Arabic & English GCC banks, reviewed before saving',
      qa_csv: 'Import CSV Statement',
      qa_csv_sub: 'Upload bank or card CSV transactions',
      qa_invest: 'Add Investment',
      qa_invest_sub: 'Stocks, gold, metals, or property',
      add_expense_title: 'Add Expense',
      save_expense_btn: 'Save Expense',
      split_toggle_label: 'Split across categories',
      attach_receipt_label: 'Attach Receipt Photo',
      spender_label: 'Who spent',
      add_income_title: 'Add Income',
      add_savings_title: 'Add to Savings Account',
      pay_cc_title: 'Pay Credit Card Bill',
      send_home_title: 'Send to Home Account',
      sms_modal_title: 'Bank SMS Queue & Parser',
      sms_paste_clipboard: 'Paste Clipboard',
      sms_queue_btn: 'Parse to Review Queue',
      sms_confirm_save: 'Confirm & Save',

      // Settings & Privacy
      settings_title: 'Settings & Privacy',
      lang_section: 'Language / اللغة / زبان',
      appearance_section: 'Appearance',
      theme_light: 'Light',
      theme_dark: 'Dark',
      theme_system: 'System',
      features_section: 'Features Shown',
      household_section: 'Household / Spouse Sharing',
      app_lock_section: 'Screen Lock (4-Digit PIN & Biometric)',
      setup_wizard_again: 'Run Setup Wizard Again',
      manage_categories: 'Manage Categories',
      payday_schedule: 'Payday Schedule',
      edit_rates_menu: 'Edit Metal & Exchange Rates',
      backups_policy_menu: 'Backups, Encryption & Data Policy',
      replay_tour: 'Replay 30-Second Tour',
      reload_app: 'Reload App',
      data_safety_title: 'Data Safety & Backups',
      privacy_banner_title: 'Data & Privacy Policy'
    },

    ar: {
      // Navigation & Shell
      nav_overview: 'نظرة عامة',
      nav_accounts: 'الحسابات',
      nav_invest: 'الاستثمارات',
      nav_reports: 'التقارير',
      btn_quick_add: 'إضافة سريعة',
      btn_settings: 'الإعدادات',
      btn_hide: 'إخفاء',
      btn_show: 'إظهار',
      btn_close: 'إغلاق',
      btn_save: 'حفظ',
      btn_cancel: 'إلغاء',
      btn_done: 'تم',
      btn_back: 'رجوع',
      btn_next: 'التالي',
      btn_refresh: 'تحديث',
      btn_export: 'تصدير',
      btn_filter: 'تصفية',
      btn_edit: 'تعديل',
      btn_delete: 'حذف',
      btn_add: 'إضافة',
      btn_confirm: 'تأكيد',
      btn_discard: 'تجاهل',

      // Demo Banner & Hero
      demo_banner_text: 'بيانات تجريبية مفعلة — استكشف بحرية',
      demo_banner_clear: 'مسح والبدء من جديد',
      hero_available: 'الرصيد المتاح',
      hero_spent: 'المصروف',
      hero_days_left: 'أيام للراتب',
      hero_safe_per_day: 'آمن للصرف',
      hero_per_day: '/ يوم',
      pay_period: 'فترة الراتب',

      // Overview Subtabs & Empty State
      tab_transactions: 'العمليات',
      tab_budget: 'الميزانية والفواتير',
      recent_expenses: 'أحدث المصروفات',
      ph_search: 'ابحث في المصروفات...',
      all_pay_periods: 'كل فترات الراتب',
      all_accounts: 'كل الحسابات',
      all_members: 'كل الأفراد',
      empty_title: 'جاهز لتتبع أموالك',
      empty_sub: 'أضف راتبك أو جرب البيانات التجريبية لاستكشاف التطبيق فوراً.',
      empty_btn_salary: 'إضافة الراتب',
      empty_btn_demo: 'تجربة بيانات تجريبية',
      empty_btn_tour: 'جولة 30 ثانية',
      upcoming_bills: 'الفواتير القادمة',
      sms_review_banner: 'رسائل بانتظار المراجعة',

      // Budget & Bills Overview Subpanel
      pay_period_budget: 'ميزانية فترة الراتب',
      pay_period_sub: 'تمتد من يوم الراتب إلى الراتب التالي',
      category_budgets_title: 'ميزانيات الفئات',
      category_budgets_sub: 'حدد سقفاً شهرياً لكل فئة',
      written_insights_title: 'تحليلات ذكية',
      end_of_period_btn: 'ملخص الفترة',
      earned_this_period: 'الدخل هذه الفترة',
      savings_account: 'حساب المدخرات',
      credit_card_due: 'مستحق البطاقة',
      investments_label: 'الاستثمارات',
      home_account: 'حساب البلد',
      card_bill: 'فاتورة البطاقة',
      savings_goals: 'أهداف الادخار',
      progress_label: 'التقدم',
      salary_account: 'حساب الراتب',
      credit_card: 'البطاقة الائتمانية',

      // Accounts Tab
      accounts_subtitle: 'أرصدة متسقة بين الراتب والمدخرات والبطاقة والمزيد',
      subtab_salary_savings: 'الراتب والمدخرات',
      subtab_bills: 'الفواتير',
      subtab_goals: 'الأهداف',
      subtab_more: 'المزيد',
      savings_account_balance: 'رصيد حساب المدخرات',
      where_salary_went: 'أين ذهب راتبك',
      total_income: 'إجمالي الدخل',
      salary_expenses: 'مصروفات حساب الراتب',
      cc_bills_paid: 'فواتير البطاقة المسددة',
      moved_to_savings: 'المحول إلى المدخرات',
      gold_metals: 'الذهب والمعادن',
      stocks_assets: 'الأسهم والأصول',
      sent_home: 'المحول لحساب البلد',
      salary_left: 'المتبقي من الراتب',
      income_history: 'سجل الدخل',
      savings_history: 'سجل المدخرات',
      unpaid_cc_balance: 'رصيد البطاقة غير المسدد',
      pay_card: 'سداد البطاقة',
      card_payment_history: 'سجل سداد البطاقة',
      recurring_bills_title: 'الفواتير المتكررة والتنبيهات',
      recurring_bills_sub: 'تابع الإيجار وفاتورة البطاقة والمدارس مع تصدير للتقويم.',
      enable_alerts: 'تفعيل التنبيهات',
      save_recurring_bill: 'حفظ الفاتورة المتكررة',
      savings_goals_sub: 'ضع أهدافاً لصندوق الطوارئ أو السفر أو المشتريات الكبيرة.',
      add_goal: 'إضافة هدف',
      more_tools_title: 'أدوات الاستيراد والأسرة',
      csv_import_btn: 'استيراد كشف CSV',
      spouse_merge_btn: 'دمج ملف الشريك',
      remit_insights_title: 'تحليل سعر الصرف (30 يوماً)',
      mid_market_rate: 'سعر السوق الوسطي',
      exchange_house_rate: 'سعر الصرافة',
      transfers_sent_home: 'التحويلات المرسلة للبلد',
      money_lent_title: 'قروض للآخرين (لك)',
      money_borrowed_title: 'قروض عليك (مقترضة)',

      // Investments Tab
      live_portfolio: 'المحفظة المباشرة',
      edit_rates: 'تعديل الأسعار',
      total_portfolio_value: 'إجمالي قيمة المحفظة',
      subtab_markets: 'الأسواق',
      subtab_metals: 'الذهب والمعادن',
      subtab_property: 'العقار',
      subtab_activity: 'النشاط',
      investment_cash: 'نقد الاستثمار',
      buy_sell_history: 'سجل البيع والشراء',
      sold_market_assets: 'الأصول المباعة',
      sold_metals: 'المعادن المباعة',

      // Reports & Zakat Tab
      reports_subtitle: 'التحليلات والرسوم وصافي الثروة والزكاة',
      subtab_spending: 'الإنفاق والرسوم',
      subtab_networth: 'صافي الثروة',
      subtab_zakat: 'الزكاة',
      mode_pay_period: 'فترة الراتب',
      mode_year: 'السنة',
      mode_all_time: 'كل الوقت',
      mom_chart_title: 'مقارنة الفترات (الدخل مقابل الصرف)',
      mom_chart_sub: 'مقارنة آخر 5 فترات راتب جنباً إلى جنب',
      spending_by_category: 'الإنفاق حسب الفئة',
      how_you_paid: 'طريقة الدفع',
      top_repeat_items: 'أكثر البنود تكراراً',
      total_net_worth: 'إجمالي صافي الثروة',
      income_sources: 'مصادر الدخل',
      year_by_year_history: 'السجل السنوي',
      zakat_calculator: 'حاسبة الزكاة',
      zakat_calculate: 'احسب الزكاة',
      zakat_nisab_choice: 'معيار النصاب',
      zakat_nisab_auto: 'تلقائي (حسب المذهب)',
      zakat_nisab_silver: 'الفضة (612.36 جم)',
      zakat_nisab_gold: 'الذهب (87.48 جم)',
      zakat_jewelry_toggle: 'ذهب 22/18 قيراط للزينة الشخصية',
      zakat_verification: 'التحقق من الحساب خطوة بخطوة',
      zakat_schedule: 'جدول الزكاة السنوي (كل 354 يوماً)',
      zakat_mark_paid: 'تسجيل سداد الزكاة',

      // Quick Add & Modals
      quick_add_title: 'إضافة سريعة',
      qa_expense: 'إضافة مصروف',
      qa_expense_sub: '3 نقرات: المبلغ، الفئة، حفظ',
      qa_income: 'إضافة دخل',
      qa_income_sub: 'راتب أو مكافأة أو دخل إضافي',
      qa_savings: 'إضافة مدخرات',
      qa_savings_sub: 'التحويل إلى المدخرات أو هدف',
      qa_bill: 'إضافة فاتورة متكررة',
      qa_bill_sub: 'إيجار، بطاقة، رسوم مدارس',
      qa_pay_cc: 'سداد البطاقة الائتمانية',
      qa_pay_cc_sub: 'سداد من الراتب أو المدخرات',
      qa_remit: 'تحويل لبلدك',
      qa_remit_sub: 'تسجيل تحويل إلى حساب البلد',
      qa_sms: 'لصق أو مراجعة رسالة البنك',
      qa_sms_sub: 'يدعم العربية والإنجليزية مع المراجعة قبل الحفظ',
      qa_csv: 'استيراد كشف حساب CSV',
      qa_csv_sub: 'رفع عمليات البنك أو البطاقة من ملف CSV',
      qa_invest: 'إضافة استثمار',
      qa_invest_sub: 'أسهم أو ذهب أو عقار',
      add_expense_title: 'إضافة مصروف',
      save_expense_btn: 'حفظ المصروف',
      split_toggle_label: 'تقسيم على عدة فئات',
      attach_receipt_label: 'إرفاق صورة الإيصال',
      spender_label: 'من أنفق',
      add_income_title: 'إضافة دخل',
      add_savings_title: 'إضافة إلى المدخرات',
      pay_cc_title: 'سداد فاتورة البطاقة',
      send_home_title: 'تحويل إلى حساب البلد',
      sms_modal_title: 'قائمة مراجعة رسائل البنك',
      sms_paste_clipboard: 'لصق من الحافظة',
      sms_queue_btn: 'تحليل وإضافة للمراجعة',
      sms_confirm_save: 'تأكيد وحفظ',

      // Settings & Privacy
      settings_title: 'الإعدادات والخصوصية',
      lang_section: 'Language / اللغة / زبان',
      appearance_section: 'المظهر',
      theme_light: 'فاتح',
      theme_dark: 'داكن',
      theme_system: 'النظام',
      features_section: 'الميزات المعروضة',
      household_section: 'المشاركة العائلية / الزوجين',
      app_lock_section: 'قفل الشاشة (رمز 4 أرقام وبصمة)',
      setup_wizard_again: 'إعادة معالج الإعداد',
      manage_categories: 'إدارة الفئات',
      payday_schedule: 'جدول يوم الراتب',
      edit_rates_menu: 'تعديل أسعار المعادن والصرف',
      backups_policy_menu: 'النسخ الاحتياطي والتشفير والخصوصية',
      replay_tour: 'إعادة جولة 30 ثانية',
      reload_app: 'إعادة تحميل التطبيق',
      data_safety_title: 'سلامة البيانات والنسخ الاحتياطي',
      privacy_banner_title: 'سياسة البيانات والخصوصية'
    },

    ur: {
      // Navigation & Shell
      nav_overview: 'جائزہ',
      nav_accounts: 'اکاؤنٹس',
      nav_invest: 'سرمایہ کاری',
      nav_reports: 'رپورٹس',
      btn_quick_add: 'فوری شامل کریں',
      btn_settings: 'ترتیبات',
      btn_hide: 'چھپائیں',
      btn_show: 'دکھائیں',
      btn_close: 'بند کریں',
      btn_save: 'محفوظ کریں',
      btn_cancel: 'منسوخ',
      btn_done: 'مکمل',
      btn_back: 'واپس',
      btn_next: 'اگلا',
      btn_refresh: 'تازہ کریں',
      btn_export: 'برآمد کریں',
      btn_filter: 'فلٹر',
      btn_edit: 'ترمیم',
      btn_delete: 'حذف',
      btn_add: 'شامل کریں',
      btn_confirm: 'تصدیق کریں',
      btn_discard: 'مسترد کریں',

      // Demo Banner & Hero
      demo_banner_text: 'نمونہ ڈیٹا فعال ہے — آزادانہ دیکھیں',
      demo_banner_clear: 'صاف کریں اور نیا شروع کریں',
      hero_available: 'دستیاب بیلنس',
      hero_spent: 'خرچ شدہ',
      hero_days_left: 'تنخواہ میں دن',
      hero_safe_per_day: 'روزانہ محفوظ خرچ',
      hero_per_day: '/ دن',
      pay_period: 'تنخواہ کا دور',

      // Overview Subtabs & Empty State
      tab_transactions: 'حالیہ اخراجات',
      tab_budget: 'بجٹ اور بل',
      recent_expenses: 'حالیہ اخراجات',
      ph_search: 'اخراجات تلاش کریں...',
      all_pay_periods: 'تمام ادوار',
      all_accounts: 'تمام اکاؤنٹس',
      all_members: 'تمام افراد',
      empty_title: 'اپنے پیسوں کا حساب شروع کریں',
      empty_sub: 'اپنی تنخواہ شامل کریں یا نمونہ ڈیٹا کے ساتھ ایپ دیکھیں۔',
      empty_btn_salary: 'تنخواہ شامل کریں',
      empty_btn_demo: 'نمونہ ڈیٹا دیکھیں',
      empty_btn_tour: '30 سیکنڈ ٹور',
      upcoming_bills: 'آنے والے بل',
      sms_review_banner: 'ایس ایم ایس جائزہ قطار',

      // Budget & Bills Overview Subpanel
      pay_period_budget: 'تنخواہ کے دور کا بجٹ',
      pay_period_sub: 'ایک تنخواہ سے اگلی تنخواہ تک',
      category_budgets_title: 'کیٹیگری بجٹ',
      category_budgets_sub: 'ہر کیٹیگری کے لیے ماہانہ حد مقرر کریں',
      written_insights_title: 'اہم نکات اور بصیرت',
      end_of_period_btn: 'دور کا خلاصہ',
      earned_this_period: 'اس دور کی آمدنی',
      savings_account: 'بچت اکاؤنٹ',
      credit_card_due: 'کریڈٹ کارڈ واجب الادا',
      investments_label: 'سرمایہ کاری',
      home_account: 'ہوم اکاؤنٹ',
      card_bill: 'کارڈ بل',
      savings_goals: 'بچت کے اہداف',
      progress_label: 'پیش رفت',
      salary_account: 'تنخواہ اکاؤنٹ',
      credit_card: 'کریڈٹ کارڈ',

      // Accounts Tab
      accounts_subtitle: 'تنخواہ، بچت، کریڈٹ کارڈ اور مزید کا مکمل حساب',
      subtab_salary_savings: 'تنخواہ اور بچت',
      subtab_bills: 'بل',
      subtab_goals: 'اہداف',
      subtab_more: 'مزید',
      savings_account_balance: 'بچت اکاؤنٹ بیلنس',
      where_salary_went: 'آپ کی تنخواہ کہاں گئی',
      total_income: 'کل آمدنی',
      salary_expenses: 'تنخواہ اکاؤنٹ کے اخراجات',
      cc_bills_paid: 'ادا شدہ کارڈ بل',
      moved_to_savings: 'بچت میں منتقل',
      gold_metals: 'سونا اور دھاتیں',
      stocks_assets: 'اسٹاکس اور اثاثے',
      sent_home: 'وطن بھیجی گئی رقم',
      salary_left: 'باقی تنخواہ',
      income_history: 'آمدنی کی تاریخ',
      savings_history: 'بچت کی تاریخ',
      unpaid_cc_balance: 'باقی کریڈٹ کارڈ بل',
      pay_card: 'کارڈ ادا کریں',
      card_payment_history: 'کارڈ ادائیگی کی تاریخ',
      recurring_bills_title: 'ماہانہ بل اور یاددہانی',
      recurring_bills_sub: 'کرایہ، کارڈ بل اور اسکول فیس ٹریک کریں اور کیلنڈر الرٹ محفوظ کریں۔',
      enable_alerts: 'الرٹس فعال کریں',
      save_recurring_bill: 'بل محفوظ کریں',
      savings_goals_sub: 'ایمرجنسی فنڈ، سفر یا بڑی خریداری کے اہداف مقرر کریں۔',
      add_goal: 'ہدف شامل کریں',
      more_tools_title: 'امپورٹ اور گھریلو ٹولز',
      csv_import_btn: 'CSV اسٹیٹمنٹ امپورٹ',
      spouse_merge_btn: 'شریک حیات فائل ضم کریں',
      remit_insights_title: 'ایکسچینج ریٹ کا جائزہ (30 دن)',
      mid_market_rate: 'مڈ مارکیٹ ریٹ',
      exchange_house_rate: 'ایکسچینج ہاؤس ریٹ',
      transfers_sent_home: 'وطن بھیجی گئی رقوم',
      money_lent_title: 'دوسروں کو دیا گیا قرض',
      money_borrowed_title: 'لیا گیا قرض (واجب الادا)',

      // Investments Tab
      live_portfolio: 'لائیو پورٹ فولیو',
      edit_rates: 'ریٹس تبدیل کریں',
      total_portfolio_value: 'کل پورٹ فولیو ویلیو',
      subtab_markets: 'مارکیٹس',
      subtab_metals: 'سونا اور دھاتیں',
      subtab_property: 'پراپرٹی',
      subtab_activity: 'سرگرمی',
      investment_cash: 'سرمایہ کاری نقد',
      buy_sell_history: 'خرید و فروخت کی تاریخ',
      sold_market_assets: 'فروخت شدہ اثاثے',
      sold_metals: 'فروخت شدہ دھاتیں',

      // Reports & Zakat Tab
      reports_subtitle: 'بصیرت، چارٹس، کل اثاثے اور زکوٰۃ',
      subtab_spending: 'اخراجات اور چارٹس',
      subtab_networth: 'کل مالیت',
      subtab_zakat: 'زکوٰۃ',
      mode_pay_period: 'تنخواہ کا دور',
      mode_year: 'سال',
      mode_all_time: 'تمام وقت',
      mom_chart_title: 'ماہ بہ ماہ (آمدنی بمقابلہ خرچ)',
      mom_chart_sub: 'گزشتہ 5 تنخواہ کے ادوار کا تقابل',
      spending_by_category: 'کیٹیگری کے مطابق خرچ',
      how_you_paid: 'ادائیگی کا طریقہ',
      top_repeat_items: 'بار بار ہونے والے اخراجات',
      total_net_worth: 'کل خالص مالیت',
      income_sources: 'آمدنی کے ذرائع',
      year_by_year_history: 'سال بہ سال ریکارڈ',
      zakat_calculator: 'زکوٰۃ کیلکولیٹر',
      zakat_calculate: 'حساب لگائیں',
      zakat_nisab_choice: 'نصاب کا معیار',
      zakat_nisab_auto: 'خودکار (فقہی مسلک)',
      zakat_nisab_silver: 'چاندی (612.36 گرام)',
      zakat_nisab_gold: 'سونا (87.48 گرام)',
      zakat_jewelry_toggle: '22K/18K سونا ذاتی استعمال کا زیور ہے',
      zakat_verification: 'مرحلہ وار حساب کی تصدیق',
      zakat_schedule: 'سالانہ زکوٰۃ شیڈول (ہر 354 دن)',
      zakat_mark_paid: 'زکوٰۃ ادا شدہ درج کریں',

      // Quick Add & Modals
      quick_add_title: 'فوری شامل کریں',
      qa_expense: 'خرچ شامل کریں',
      qa_expense_sub: '3 کلکس: رقم، کیٹیگری، محفوظ کریں',
      qa_income: 'آمدنی شامل کریں',
      qa_income_sub: 'تنخواہ، بونس یا اضافی رقم',
      qa_savings: 'بچت شامل کریں',
      qa_savings_sub: 'بچت یا ہدف میں منتقل کریں',
      qa_bill: 'ماہانہ بل شامل کریں',
      qa_bill_sub: 'کرایہ، کارڈ بل، اسکول فیس',
      qa_pay_cc: 'کریڈٹ کارڈ بل ادا کریں',
      qa_pay_cc_sub: 'تنخواہ یا بچت سے ادائیگی',
      qa_remit: 'وطن رقم بھیجیں',
      qa_remit_sub: 'ہوم اکاؤنٹ میں منتقلی درج کریں',
      qa_sms: 'بینک ایس ایم ایس پیسٹ یا چیک کریں',
      qa_sms_sub: 'عربی و انگریزی بینک الرٹس، محفوظ کرنے سے پہلے جائزہ',
      qa_csv: 'CSV اسٹیٹمنٹ امپورٹ کریں',
      qa_csv_sub: 'بینک یا کارڈ کی CSV فہرست اپلوڈ کریں',
      qa_invest: 'سرمایہ کاری شامل کریں',
      qa_invest_sub: 'اسٹاکس، سونا یا پراپرٹی',
      add_expense_title: 'خرچ شامل کریں',
      save_expense_btn: 'خرچ محفوظ کریں',
      split_toggle_label: 'متعدد کیٹیگریز میں تقسیم کریں',
      attach_receipt_label: 'رسید کی تصویر منسلک کریں',
      spender_label: 'کس نے خرچ کیا',
      add_income_title: 'آمدنی شامل کریں',
      add_savings_title: 'بچت اکاؤنٹ میں شامل کریں',
      pay_cc_title: 'کریڈٹ کارڈ بل ادا کریں',
      send_home_title: 'ہوم اکاؤنٹ میں بھیجیں',
      sms_modal_title: 'بینک ایس ایم ایس جائزہ قطار',
      sms_paste_clipboard: 'کلپ بورڈ سے پیسٹ کریں',
      sms_queue_btn: 'جائزہ قطار میں شامل کریں',
      sms_confirm_save: 'تصدیق اور محفوظ کریں',

      // Settings & Privacy
      settings_title: 'ترتیبات اور رازداری',
      lang_section: 'Language / اللغة / زبان',
      appearance_section: 'ظاہری شکل',
      theme_light: 'روشن',
      theme_dark: 'تاریک',
      theme_system: 'سسٹم',
      features_section: 'ظاہر کردہ فیچرز',
      household_section: 'گھریلو / شریک حیات شیئرنگ',
      app_lock_section: 'اسکرین لاک (4 ہندسوں کا پن اور بائیو میٹرک)',
      setup_wizard_again: 'سیٹ اپ وزرڈ دوبارہ چلائیں',
      manage_categories: 'کیٹیگریز منظم کریں',
      payday_schedule: 'تنخواہ کی تاریخ کا شیڈول',
      edit_rates_menu: 'دھات اور ایکسچینج ریٹس تبدیل کریں',
      backups_policy_menu: 'بیک اپ، انکرپشن اور ڈیٹا پالیسی',
      replay_tour: '30 سیکنڈ ٹور دوبارہ دیکھیں',
      reload_app: 'ایپ دوبارہ لوڈ کریں',
      data_safety_title: 'ڈیٹا کی حفاظت اور بیک اپ',
      privacy_banner_title: 'ڈیٹا اور رازداری کی پالیسی'
    }
  };

  function getLang() {
    try {
      const l = localStorage.getItem('mizan_lang_v1') || 'en';
      return TRANSLATIONS[l] ? l : 'en';
    } catch (e) {
      return 'en';
    }
  }

  function t(key, vars) {
    const lang = getLang();
    let txt = (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.en[key] || key;
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach((vk) => {
        txt = txt.replace(new RegExp(`\\{${vk}\\}`, 'g'), String(vars[vk]));
      });
    }
    return txt;
  }

  function translateDom() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const k = el.getAttribute('data-i18n-placeholder');
      if (k) el.setAttribute('placeholder', t(k));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const k = el.getAttribute('data-i18n-aria');
      if (k) el.setAttribute('aria-label', t(k));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const k = el.getAttribute('data-i18n-title');
      if (k) el.setAttribute('title', t(k));
    });
  }

  function applyLanguage(lang) {
    const clean = TRANSLATIONS[lang] ? lang : 'en';
    try { localStorage.setItem('mizan_lang_v1', clean); } catch (e) {}
    const isRtl = clean === 'ar' || clean === 'ur';
    document.documentElement.lang = clean;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    translateDom();
    document.querySelectorAll('.lang-choice-btn').forEach((btn) => {
      const active = btn.dataset.langChoice === clean;
      btn.className = active
        ? 'lang-choice-btn py-2 rounded-lg text-xs font-bold bg-white text-slate-900 shadow-xs'
        : 'lang-choice-btn py-2 rounded-lg text-xs font-semibold text-slate-600';
    });
  }

  // --- WebCrypto: PIN Hashing, Sync ID Hashing & AES-256-GCM Backups ---
  async function sha256Hex(str) {
    const data = new TextEncoder().encode(String(str));
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261;
    for (let i = 0; i < data.length; i++) {
      h ^= data[i];
      h = Math.imul(h, 16777619);
    }
    return String(h >>> 0);
  }

  async function hashPin(pin) {
    return sha256Hex(`mizan_pin_salt_2026:${String(pin)}`);
  }

  async function hashSyncKeyId(passphrase) {
    // Derived opaque server lookup ID so the encryption passphrase never leaves the browser
    return sha256Hex(`mizan_sync_lookup_v1:${String(passphrase)}`);
  }

  function bufToB64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64ToBuf(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function deriveAesKey(password, saltBytes) {
    const enc = new TextEncoder();
    const baseKey = await window.crypto.subtle.importKey(
      'raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveKey']
    );
    return window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptBackupPayload(payloadObj, password) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Encrypted backup requires a modern browser or HTTPS context.');
    }
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveAesKey(password, salt);
    const encoded = new TextEncoder().encode(JSON.stringify(payloadObj));
    const cipher = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
    return {
      mizanEncrypted: true,
      v: 1,
      alg: 'AES-256-GCM',
      salt: bufToB64(salt),
      iv: bufToB64(iv),
      data: bufToB64(cipher)
    };
  }

  async function decryptBackupPayload(envelope, password) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Decryption requires a modern browser or HTTPS context.');
    }
    const salt = b64ToBuf(envelope.salt);
    const iv = b64ToBuf(envelope.iv);
    const data = b64ToBuf(envelope.data);
    const key = await deriveAesKey(password, salt);
    const plain = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
    return JSON.parse(new TextDecoder().decode(plain));
  }

  // --- Local WebAuthn Biometric Screen-Lock Helper ---
  const WEBAUTHN_CRED_KEY = 'mizan_webauthn_cred_v1';

  function isCapacitorOrNonHttpsIos() {
    try {
      const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
      const isCap = Boolean(window.Capacitor) || window.location.protocol === 'capacitor:';
      return isCap || (isIos && window.location.protocol !== 'https:');
    } catch (e) {
      return false;
    }
  }

  function isBiometricSupported() {
    return Boolean(
      !isCapacitorOrNonHttpsIos() &&
      window.PublicKeyCredential &&
      navigator.credentials &&
      typeof navigator.credentials.create === 'function' &&
      window.isSecureContext
    );
  }

  function hasBiometricLock() {
    try {
      return Boolean(localStorage.getItem(WEBAUTHN_CRED_KEY));
    } catch (e) {
      return false;
    }
  }

  async function registerBiometricLock() {
    if (isCapacitorOrNonHttpsIos()) {
      throw new Error('Face ID / Passkey requires opening the app in Safari over HTTPS (blocked by iOS inside sideloaded WebView apps). Use the 4-digit PIN lock instead.');
    }
    if (!isBiometricSupported()) {
      throw new Error('Biometric passkey unlock requires Safari/Chrome over HTTPS.');
    }
    const challenge = window.crypto.getRandomValues(new Uint8Array(32));
    const userId = window.crypto.getRandomValues(new Uint8Array(16));
    const rpObj = { name: 'Mizan Wealth' };
    if (window.location.hostname && window.location.hostname !== 'localhost' && window.location.hostname.includes('.')) {
      rpObj.id = window.location.hostname;
    }
    try {
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: rpObj,
          user: { id: userId, name: 'mizan-local-user', displayName: 'Mizan Wealth User' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required'
          },
          timeout: 60000
        }
      });
      if (!cred || !cred.rawId) throw new Error('Biometric enrollment cancelled.');
      const credIdB64 = bufToB64(cred.rawId);
      localStorage.setItem(WEBAUTHN_CRED_KEY, credIdB64);
      return true;
    } catch (err) {
      if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) {
        throw new Error('Biometric prompt was blocked or cancelled in this browser/app. Use the 4-digit PIN lock instead.');
      }
      throw err;
    }
  }

  async function verifyBiometricLock() {
    const stored = localStorage.getItem(WEBAUTHN_CRED_KEY);
    if (!stored || !isBiometricSupported()) return false;
    const challenge = window.crypto.getRandomValues(new Uint8Array(32));
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [{ id: b64ToBuf(stored), type: 'public-key' }],
        userVerification: 'required',
        timeout: 60000
      }
    });
    return Boolean(assertion);
  }

  function clearBiometricLock() {
    try { localStorage.removeItem(WEBAUTHN_CRED_KEY); } catch (e) {}
  }

  // --- Sample Dataset Builder ---
  function buildSampleDataset(baseCode, remitCode, todayISO) {
    const scale = (baseCode === 'KWD' || baseCode === 'OMR' || baseCode === 'BHD') ? 0.1 : 1;
    const roundAmt = (n) => Number((n * scale).toFixed(2));
    const shiftDate = (daysAgo) => {
      const [y, m, d] = todayISO.split('-').map(Number);
      const dt = new Date(y, m - 1, d - daysAgo);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    };
    const nowId = Date.now();
    return {
      isDemoData: true,
      incomes: [
        { id: nowId + 1, type: 'salary', label: 'Monthly Salary', amount: roundAmt(15000), icon: '💼', dateISO: shiftDate(10), date: shiftDate(10) }
      ],
      expenses: [
        { id: nowId + 2, label: 'Apartment Rent', category: 'Rent & Housing', paymentMethod: 'debit', amount: roundAmt(4500), originalAmount: roundAmt(4500), originalCurrency: baseCode, icon: '🏠', time: '9:00 AM', dateISO: shiftDate(9), source: 'manual', member: 'Me' },
        { id: nowId + 3, label: 'Carrefour Supermarket', category: 'Grocery', paymentMethod: 'debit', amount: roundAmt(420), originalAmount: roundAmt(420), originalCurrency: baseCode, icon: '🛒', time: '6:15 PM', dateISO: shiftDate(6), source: 'sms', member: 'Me' },
        { id: nowId + 4, label: 'Woqod Fuel', category: 'Car & Transport', paymentMethod: 'credit', amount: roundAmt(110), originalAmount: roundAmt(110), originalCurrency: baseCode, icon: '🚗', time: '8:20 AM', dateISO: shiftDate(4), source: 'sms', member: 'Me' },
        { id: nowId + 5, label: 'Specialty Coffee', category: 'Dine Out', paymentMethod: 'debit', amount: roundAmt(24), originalAmount: roundAmt(24), originalCurrency: baseCode, icon: '🍽️', time: '10:30 AM', dateISO: shiftDate(2), source: 'manual', member: 'Me' },
        { id: nowId + 6, label: 'School Supplies', category: 'Family & Kids', paymentMethod: 'credit', amount: roundAmt(260), originalAmount: roundAmt(260), originalCurrency: baseCode, icon: '👨‍👩‍👧‍👦', time: '4:00 PM', dateISO: shiftDate(1), source: 'manual', member: 'Me' }
      ],
      savingsTransfers: [
        { id: nowId + 7, label: 'Monthly Savings', amount: roundAmt(2500), deductFromSalary: true, dateISO: shiftDate(8), date: shiftDate(8) }
      ],
      recurringBills: [
        { id: nowId + 8, name: 'Apartment Rent', amount: roundAmt(4500), dueDay: 1, account: 'debit', category: 'Rent & Housing', remind: true, lastPaidPeriod: '' },
        { id: nowId + 9, name: 'Home Internet & Mobile', amount: roundAmt(350), dueDay: 15, account: 'credit', category: 'Subscriptions', remind: true, lastPaidPeriod: '' }
      ],
      savingsGoals: [
        { id: nowId + 10, name: 'Emergency Fund', target: roundAmt(30000), saved: roundAmt(12500), targetDate: '' },
        { id: nowId + 11, name: 'Family Vacation', target: roundAmt(10000), saved: roundAmt(3000), targetDate: '' }
      ],
      pkTransfers: remitCode && remitCode !== 'NONE' ? [
        { id: nowId + 12, amountQAR: roundAmt(2000), approxPKR: 0, fundingSource: 'salary', fromSalary: true, purpose: 'Family Support', label: 'Monthly Transfer Home', dateISO: shiftDate(7), date: shiftDate(7) }
      ] : []
    };
  }

  // --- 30-Day Exchange Rate History ---
  function recordFxHistory(baseCode, remitCode, rateValue) {
    if (!baseCode || !remitCode || remitCode === 'NONE' || !(rateValue > 0)) return;
    const key = `mizan_fx_hist_${baseCode}_${remitCode}`;
    const today = new Date().toISOString().slice(0, 10);
    try {
      const raw = localStorage.getItem(key);
      const list = raw ? JSON.parse(raw) : [];
      const filtered = Array.isArray(list) ? list.filter((x) => x.date !== today) : [];
      filtered.push({ date: today, rate: Number(rateValue) });
      localStorage.setItem(key, JSON.stringify(filtered.slice(-30)));
    } catch (e) {}
  }

  function getFxHistoryStats(baseCode, remitCode, currentRate) {
    const key = `mizan_fx_hist_${baseCode}_${remitCode}`;
    try {
      const raw = localStorage.getItem(key);
      const list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list) || list.length === 0) {
        return { count: 1, high: currentRate, low: currentRate, avg: currentRate, points: [currentRate] };
      }
      const rates = list.map((x) => Number(x.rate)).filter((r) => r > 0);
      if (rates.length === 0) return { count: 1, high: currentRate, low: currentRate, avg: currentRate, points: [currentRate] };
      const high = Math.max(...rates);
      const low = Math.min(...rates);
      const avg = rates.reduce((a, b) => a + b, 0) / rates.length;
      return { count: rates.length, high, low, avg, points: rates };
    } catch (e) {
      return { count: 1, high: currentRate, low: currentRate, avg: currentRate, points: [currentRate] };
    }
  }

  // --- .ICS Calendar Reminder Export for Recurring Bills ---
  function downloadBillCalendarReminder(bill, baseCurrency) {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(Math.min(28, Math.max(1, Number(bill.dueDay) || 1))).padStart(2, '0');
    const dtStart = `${y}${m}${d}`;
    const uid = `mizan-bill-${bill.id || Date.now()}@mizanwealth.app`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Mizan Wealth//Bill Reminder//EN',
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      'RRULE:FREQ=MONTHLY',
      `SUMMARY:Bill Due: ${bill.name} (${baseCurrency} ${Number(bill.amount).toFixed(2)})`,
      `DESCRIPTION:Monthly recurring bill reminder from Mizan Wealth.`,
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      `DESCRIPTION:${bill.name} is due tomorrow`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${String(bill.name || 'bill').replace(/[^a-z0-9]/gi, '_')}_reminder.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // --- Arabic & English GCC Bank Detector + Numeral Normalizer + SMS Parser ---
  function normalizeDigits(str) {
    const ar = '٠١٢٣٤٥٦٧٨٩';
    const fa = '۰۱۲۳۴۵۶۷۸۹';
    return String(str || '')
      .replace(/[٠-٩]/g, (d) => String(ar.indexOf(d)))
      .replace(/[۰-۹]/g, (d) => String(fa.indexOf(d)))
      .replace(/٫/g, '.')
      .replace(/٬/g, ',');
  }

  function detectQatarBankMeta(text) {
    const s = String(text || '');
    if (/\bqnb\b|قطر الوطني/i.test(s)) return 'QNB';
    if (/\bdukhan\b|\bbarwa\b|بنك دخان|دخان/i.test(s)) return 'Dukhan Bank';
    if (/\bcbq\b|\bcommercial\s*bank\b|البنك التجاري/i.test(s)) return 'CBQ';
    if (/\bdoha\s*bank\b|بنك الدوحة/i.test(s)) return 'Doha Bank';
    if (/\bmasraf\s*al\s*rayan\b|\bal\s*rayan\b|مصرف الريان/i.test(s)) return 'Al Rayan';
    if (/\bqib\b|المصرف/i.test(s)) return 'QIB';
    if (/\bal\s*rajhi\b|الراجحي/i.test(s)) return 'Al Rajhi';
    if (/\bsnb\b|\balahli\b|الأهلي/i.test(s)) return 'SNB';
    if (/\briyad\b|الرياض/i.test(s)) return 'Riyad Bank';
    if (/\benbd\b|\bemirates\s*nbd\b|الإمارات دبي الوطني/i.test(s)) return 'Emirates NBD';
    if (/\badcb\b|أبوظبي التجاري/i.test(s)) return 'ADCB';
    if (/\bfab\b|أبوظبي الأول/i.test(s)) return 'FAB';
    if (/\bdib\b|دبي الإسلامي/i.test(s)) return 'DIB';
    if (/\bkfh\b|بيت التمويل الكويتي/i.test(s)) return 'KFH';
    if (/\bnbk\b|الكويت الوطني/i.test(s)) return 'NBK';
    return '';
  }

  function mapArabicCurrencyToken(tok) {
    const c = String(tok || '').trim().toUpperCase();
    if (c === 'QR' || c === 'ر.ق' || c === 'ريال قطري') return 'QAR';
    if (c === 'SR' || c === 'ر.س' || c === 'ريال سعودي') return 'SAR';
    if (c === 'DHS' || c === 'د.إ' || c === 'درهم') return 'AED';
    if (c === 'د.ك') return 'KWD';
    if (c === 'ر.ع') return 'OMR';
    if (c === 'د.ب') return 'BHD';
    if (c === 'ج.م') return 'EGP';
    if (c === '$') return 'USD';
    if (c === '€') return 'EUR';
    if (c === '£') return 'GBP';
    return c;
  }

  function parseBankSmsAdvanced(rawText, defaultBaseCurrency = 'QAR') {
    const text = normalizeDigits(rawText).trim();
    if (!text) {
      return { ok: false, type: 'error', reason: 'Paste a bank SMS message first.' };
    }

    // Strict OTP / Verification / Promo / Credit / Refund rejection (English & Arabic)
    const isOtpOrVerification = /\b(otp|one[- ]?time\s*(?:password|passcode|pin|code)|verification\s*code|security\s*code|auth(?:entication)?\s*code|passcode|do not share|never share)\b|رمز\s*(?:التحقق|التفعيل|السري|الأمان)|كلمة\s*(?:المرور|السر)\s*المؤقتة|لا\s*تشارك/i.test(text);
    if (isOtpOrVerification) {
      return {
        ok: false,
        type: 'ignored',
        reason: 'Ignored: Security/OTP verification message detected, not a purchase.'
      };
    }

    const isPromo = /\b(win|cashback\s*offer|discount\s*up\s*to|apply\s*now|pre-?approved|enjoy\s*\d+%|limited\s*offer|promo)\b|عرض\s*خاص|خصم\s*يصل|استرداد\s*نقدي|اربح/i.test(text);
    if (isPromo) {
      return {
        ok: false,
        type: 'ignored',
        reason: 'Ignored: Promotional bank message, not a transaction.'
      };
    }

    const isCreditOrRefund = /\b(credited|credit\s*to\s*your|deposited|deposit\s*of|refunded|refund\s*of|reversal|reversed|salary\s*(?:credited|received|transfer)|incoming\s*transfer|received\s*(?:from|amount))\b|تم\s*إيداع|إيداع\s*(?:مبلغ|نقدي)|تحويل\s*وارد|استلام\s*(?:راتب|حوالة|مبلغ)|تم\s*إضافة|استرجاع|استرداد\s*مبلغ|الراتب/i.test(text);
    const hasSpendWord = /\b(debited|debit\s*card|spent|paid|purchase|purchased|charged|withdrawn|withdrawal|payment\s*(?:of|at|to)|used\s*(?:for|at|on)|pos|card\s*txn|trxn\s*of|transaction\s*of)\b|عملية\s*شراء|تم\s*خصم|خصم\s*(?:مبلغ|من)|مشتريات|سحب\s*نقدي|شراء\s*(?:بمبلغ|من|عبر)|نقاط\s*البيع|دفع\s*(?:مبلغ|فاتورة)/i.test(text);

    if (isCreditOrRefund) {
      return {
        ok: false,
        type: 'ignored',
        reason: 'Ignored: Credit, salary deposit, or refund alert detected (not an expense).'
      };
    }

    if (!hasSpendWord) {
      return {
        ok: false,
        type: 'ignored',
        reason: 'Ignored: No spend keyword (purchase, debited, خصم, شراء) found.'
      };
    }

    const isCreditCard = /\bcredit\s*card\b|\bcc\b|\bmastercard\s*credit\b|\bvisa\s*credit\b|بطاقة\s*ائتمان|بطاقة\s*الائتمان|البطاقة\s*الائتمانية/i.test(text);

    let currency = defaultBaseCurrency || 'QAR';
    let rawNumStr = null;

    // Strip available balance clauses before extracting transaction amount so we don't grab Avl Bal
    const cleanedForAmt = text
      .replace(/(?:avl\.?\s*bal(?:ance)?|available\s*balance|avail\.?\s*limit|remaining\s*bal(?:ance)?|الرصيد\s*(?:المتاح|المتبقي)|الحد\s*المتاح)[:\s]*(?:QAR|QR|AED|SAR|KWD|OMR|BHD|USD|EUR|GBP|INR|PKR|ر\.ق|ر\.س|د\.إ)?\s*[0-9,]+(?:\.[0-9]{1,2})?/gi, ' ');

    const currPattern = '(QAR|QR|AED|SAR|KWD|OMR|BHD|USD|EUR|GBP|TRY|INR|PKR|EGP|PHP|BDT|ر\\.ق|ر\\.س|د\\.إ|د\\.ك|ر\\.ع|د\\.ب|ج\\.م|ريال قطري|ريال سعودي|درهم|\\$|€|£)';
    const beforeMatch = cleanedForAmt.match(new RegExp(`${currPattern}\\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\\.[0-9]{1,2})?|[0-9]+(?:\\.[0-9]{1,2})?)`, 'i'));
    const afterMatch = cleanedForAmt.match(new RegExp(`([0-9]{1,3}(?:,[0-9]{3})*(?:\\.[0-9]{1,2})?|[0-9]+(?:\\.[0-9]{1,2})?)\\s*${currPattern}(?=\\s|$|[.,،])`, 'i'));
    const fallbackMatch = cleanedForAmt.match(/(?:debited|spent|paid|charged|purchase|amount|of|مبلغ|بمبلغ|خصم)\s+(?:of\s+)?([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)/i);

    if (beforeMatch) {
      currency = mapArabicCurrencyToken(beforeMatch[1]);
      rawNumStr = beforeMatch[2];
    } else if (afterMatch) {
      rawNumStr = afterMatch[1];
      currency = mapArabicCurrencyToken(afterMatch[2]);
    } else if (fallbackMatch) {
      rawNumStr = fallbackMatch[1];
    }

    // Handle generic Arabic "ريال" based on user's default base currency if SAR/QAR/OMR
    if (!beforeMatch && !afterMatch && /ريال/.test(cleanedForAmt)) {
      if (defaultBaseCurrency === 'SAR' || defaultBaseCurrency === 'QAR' || defaultBaseCurrency === 'OMR') {
        currency = defaultBaseCurrency;
      } else if (/قطري/.test(cleanedForAmt)) {
        currency = 'QAR';
      } else if (/سعودي/.test(cleanedForAmt)) {
        currency = 'SAR';
      }
    }

    if (!rawNumStr) {
      return {
        ok: false,
        type: 'error',
        reason: 'Detected a spend SMS, but could not find a valid amount.'
      };
    }

    const originalAmount = parseFloat(rawNumStr.replace(/,/g, ''));
    if (Number.isNaN(originalAmount) || originalAmount <= 0) {
      return {
        ok: false,
        type: 'error',
        reason: 'Could not read a valid positive amount from this SMS.'
      };
    }

    // Extract merchant (supports both English and Arabic markers)
    const enMerchantMatch = text.match(
      /(?:\bat\b|\bto\b|\bmerchant[:\s]+|\binfo[:\s]+)\s*([A-Za-z0-9&'’.\-/ ]{2,38}?)(?=\s*(?:\bon\b|\busing\b|\bavail|\bavl\b|\bbal|\bref\b|\bdate\b|\bcard\b|\bending\b|\bvia\b|\.|,|$))/i
    );
    const arMerchantMatch = text.match(
      /(?:لدى|في|من\s*متجر|التاجر[:\s]+)\s*([^\n.,،]{2,36}?)(?=\s*(?:بتاريخ|في\s*\d|الرصيد|بطاقة|عبر|باستخدام|الرقم|رقم|$|[.,،]))/
    );

    const bankMeta = detectQatarBankMeta(text);
    let merchant = '';
    if (enMerchantMatch && enMerchantMatch[1].trim()) {
      merchant = enMerchantMatch[1].trim();
    } else if (arMerchantMatch && arMerchantMatch[1].trim()) {
      merchant = arMerchantMatch[1].trim();
    } else {
      merchant = isCreditCard ? 'Credit Card Spend' : 'Bank Debit';
    }

    const labeledMerchant = bankMeta && !merchant.toLowerCase().includes(bankMeta.toLowerCase())
      ? `${bankMeta}: ${merchant}`
      : merchant;

    return {
      ok: true,
      originalAmount,
      originalCurrency: currency,
      paymentMethod: isCreditCard ? 'credit' : 'debit',
      merchant,
      label: labeledMerchant,
      bank: bankMeta
    };
  }

  window.MizanExtras = {
    t,
    getLang,
    translateDom,
    applyLanguage,
    hashPin,
    hashSyncKeyId,
    encryptBackupPayload,
    decryptBackupPayload,
    isBiometricSupported,
    hasBiometricLock,
    registerBiometricLock,
    verifyBiometricLock,
    clearBiometricLock,
    buildSampleDataset,
    recordFxHistory,
    getFxHistoryStats,
    downloadBillCalendarReminder,
    detectQatarBankMeta,
    normalizeDigits,
    parseBankSmsAdvanced
  };
})();
