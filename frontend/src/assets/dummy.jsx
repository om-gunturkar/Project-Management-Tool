


import {
    User, Mail, Home,
    ListChecks,
    CheckCircle2, Lock, Home as HomeIcon, Flame,
    SortDesc, SortAsc, Award,
    Edit2,
    Trash2,
    MoreVertical,
    Clock,
    Calendar,
    Columns3,
    FolderKanban,
} from "lucide-react"

// BACKEND TEST 
// DUMMY DATA
export const PRIMARY_BUTTON =
    "bg-accent text-on-accent font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-accent-hover transition-colors duration-200 disabled:opacity-50";

const backendDummy = [
    {
        title: "Buy groceries",
        description: "Milk, bread, eggs, and spinach",
        priority: "Low",
        dueDate: "2025-05-02T18:00:00.000Z",
        completed: "No"
    },
    {
        "title": "Book dentist appointment",
        "description": "Routine check-up and cleaning",
        "priority": "Medium",
        "dueDate": "2025-05-10T10:00:00.000Z",
        "completed": true
    },
    {
        "title": "Book dentist appointment",
        "description": "Routine check-up and cleaning",
        "priority": "Medium",
        "dueDate": "2025-05-10T10:00:00.000Z",
        "completed": true
    },
    {
        "title": "Pay utility bills",
        "description": "Electricity and water bills for April",
        "priority": "High",
        "dueDate": "2025-04-28T12:00:00.000Z",
        "completed": "Yes"
    }
];

// FRONTEND DUMMY DATA

// assets/formConstants.js
export const baseControlClasses =
    "w-full px-3 py-2.5 bg-field text-ink border border-field-border rounded-lg placeholder-muted focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent text-sm transition";

export const priorityStyles = {
    Low: "bg-green-50 text-green-700 border-green-200",
    Medium: "bg-yellow-50 text-yellow-700 border-yellow-200",
    High: "bg-red-50 text-red-700 border-red-200",
};

// data/defaultTask.js
export const DEFAULT_TASK = {
    title: "",
    description: "",
    priority: "Low",
    dueDate: "",
    completed: "No",
    id: null,
};

// LOGIN CSS
export const INPUTWRAPPER =
    "flex items-center bg-gray-800 border border-orange-500/40 rounded-lg px-3 py-2.5 focus-within:ring-2 focus-within:ring-orange-500 focus-within:border-orange-500 transition-all duration-200"
export const BUTTON_CLASSES =
    "w-full bg-gradient-to-r from-fuchsia-500 to-green-600 text-white text-sm font-semibold py-2.5 rounded-lg hover:shadow-md transition-all duration-200 flex items-center justify-center gap-2"

// PROFILE CSS
export const INPUT_WRAPPER =
    "flex items-center border border-green-100 rounded-lg px-3 py-2.5 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500 transition-all duration-200"
export const FULL_BUTTON =
    "w-full bg-gradient-to-r from-fuchsia-500 to-green-600 text-white py-2.5 rounded-lg hover:shadow-md transition-all duration-200 flex items-center justify-center gap-2"
export const SECTION_WRAPPER = "bg-white rounded-xl shadow-sm border border-green-100 p-6"
export const BACK_BUTTON =
    "flex items-center text-gray-600 hover:text-green-600 mb-8 transition-colors duration-200"
export const DANGER_BTN =
    "w-full text-red-600 border border-red-200 py-2.5 rounded-lg hover:bg-red-50 transition-colors duration-200"

export const personalFields = [
    { name: "name", type: "text", placeholder: "Full Name", icon: User },
    { name: "email", type: "email", placeholder: "Email", icon: Mail },
]

export const securityFields = [
    { name: "current", placeholder: "Current Password" },
    { name: "new", placeholder: "New Password" },
    { name: "confirm", placeholder: "Confirm Password" },
];

// SIDEBAR 
export const menuItems = [
    { text: "Dashboard", path: "/", icon: <Home className="w-5 h-5" /> },
    { text: "Board", path: "/board", icon: <Columns3 className="w-5 h-5" /> },
    { text: "Calendar", path: "/calendar", icon: <Calendar className="w-5 h-5" /> },
    { text: "Projects", path: "/projects", icon: <FolderKanban className="w-5 h-5" /> },
    { text: "Pending Tasks", path: "/pending", icon: <ListChecks className="w-5 h-5" /> },
    { text: "Completed Tasks", path: "/complete", icon: <CheckCircle2 className="w-5 h-5" /> },
]

export const SIDEBAR_CLASSES = {
    desktop: "hidden md:flex flex-col sticky top-[5.25rem] w-20 lg:w-60 shrink-0 max-h-[calc(100dvh-6.5rem)] overflow-y-auto rounded-xl bg-card shadow-sm border border-line",
    mobileButton: "fixed md:hidden bottom-5 left-5 z-40 bg-accent text-on-accent p-3 rounded-full shadow-lg hover:bg-accent-hover transition",
    mobileDrawerBackdrop: "fixed inset-0 bg-black/40 backdrop-blur-sm",
    mobileDrawer: "absolute top-0 left-0 w-64 h-full bg-card border-r border-line shadow-lg z-50 p-4 flex flex-col space-y-6",
}

export const LINK_CLASSES = {
    base: "group flex items-center justify-center px-4 py-2.5 rounded-xl transition-colors duration-200",
    active: "bg-accent-soft text-accent font-medium",
    inactive: "hover:bg-field text-muted hover:text-accent",
    icon: "transition-transform duration-300 group-hover:scale-110",
    text: "text-sm font-medium ml-2",
}

export const PRODUCTIVITY_CARD = {
    container: "bg-field rounded-xl p-3 border border-line",
    header: "flex items-center justify-between mb-2",
    label: "text-xs font-semibold text-ink",
    badge: "text-xs bg-accent-soft text-accent px-2 py-0.5 rounded-full",
    barBg: "w-full h-2 bg-accent-soft rounded-full overflow-hidden",
    barFg: "h-full bg-accent transition-all duration-500",
}

export const TIP_CARD = {
    container: "bg-field rounded-xl p-3 border border-line",
    iconWrapper: "p-2 bg-accent-soft rounded-lg",
    title: "text-sm font-semibold text-ink",
    text: "text-xs text-muted mt-1",
}

// SIGNUP 


export const Inputwrapper =
    "flex items-center border border-green-100 rounded-lg px-3 py-2.5 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500 transition-all duration-200"
export const BUTTONCLASSES =
    "w-full bg-gradient-to-r from-fuchsia-500 to-green-600 text-white text-sm font-semibold py-2.5 rounded-lg hover:shadow-md transition-all duration-200 flex items-center justify-center gap-2"
export const MESSAGE_SUCCESS = "bg-green-50 text-green-600 p-3 rounded-lg text-sm mb-4 border border-green-100"
export const MESSAGE_ERROR = "bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-100"

// TASK ITEM
export const getPriorityColor = (priority) => {
    const colors = {
        low: "border-success bg-success-soft text-success",
        medium: "border-warning bg-warning-soft text-warning",
        high: "border-danger bg-danger-soft text-danger",
    }
    return colors[priority?.toLowerCase()] || "border-line bg-field text-muted"
}

export const getPriorityBadgeColor = (priority) => {
    switch (priority) {
        case 'Low':
            return 'bg-success-soft text-success'
        case 'Medium':
            return 'bg-warning-soft text-warning'
        case 'High':
            return 'bg-danger-soft text-danger'
        default:
            return 'bg-field text-muted'
    }
}

// DASHBOARD
// UI Constants
export const WRAPPER = "p-4 pt-0 md:p-6 md:pt-0 min-h-screen overflow-hidden"
export const HEADER = "flex flex-wrap items-center justify-between gap-3 mb-5 md:min-h-14"
export const ADD_BUTTON =
    "flex items-center gap-2 bg-gradient-to-r from-blue-400 via-green-500 to-teal-500 text-white px-4 py-2 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 w-full md:w-auto justify-center text-sm md:text-base"
export const STATS_GRID = "grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5"
export const STAT_CARD =
    "p-3 md:p-4 rounded-xl bg-card shadow-sm min-w-0"
export const ICON_WRAPPER = "p-1.5 rounded-lg"
export const VALUE_CLASS = "text-2xl font-bold leading-none"
export const LABEL_CLASS = "text-xs text-gray-500 truncate"

// Stats definitions
export const STATS = [
    { key: "total", label: "Total Tasks", icon: HomeIcon, iconColor: "bg-accent-soft text-accent", valueKey: "total", gradient: true, borderColor: "border-line", textColor: "text-accent" },
    { key: "lowPriority", label: "Low Priority", icon: Flame, iconColor: "bg-success-soft text-success", borderColor: "border-line", valueKey: "lowPriority", textColor: "text-success" },
    { key: "mediumPriority", label: "Medium Priority", icon: Flame, iconColor: "bg-warning-soft text-warning", borderColor: "border-line", valueKey: "mediumPriority", textColor: "text-warning" },
    { key: "highPriority", label: "High Priority", icon: Flame, iconColor: "bg-danger-soft text-danger", borderColor: "border-line", valueKey: "highPriority", textColor: "text-danger" },
]

// Filter options
export const FILTER_OPTIONS = ["all", "today", "week", "high", "medium", "low"]
export const FILTER_LABELS = {
    all: "All Tasks",
    today: "Today's Tasks",
    week: "This Week",
    high: "High Priority",
    medium: "Medium Priority",
    low: "Low Priority",
}

// Empty state
export const EMPTY_STATE = {
    wrapper: "p-6 bg-white rounded-xl shadow-sm border border-green-100 text-center",
    iconWrapper: "w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4",
    btn: "px-4 py-2 bg-gradient-to-r from-blue-400 via-green-500 to-teal-500 text-white rounded-lg text-sm font-medium",
}

// Filter UI Constants
export const FILTER_WRAPPER = "flex items-center justify-between gap-3 bg-card border border-line px-4 py-3 rounded-xl shadow-sm"
export const SELECT_CLASSES = "px-3 py-2 bg-field text-ink border border-field-border rounded-lg md:hidden text-sm"
export const TABS_WRAPPER = "hidden md:flex space-x-1 bg-field border border-line p-1 rounded-lg"
export const TAB_BASE = "px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer "
export const TAB_ACTIVE = "bg-card text-accent shadow-sm"
export const TAB_INACTIVE = "text-muted hover:text-accent"


// COMPLETE TASK
export const SORT_OPTIONS = [
    { id: "newest", label: "Newest", icon: <SortDesc className="w-3 h-3" /> },
    { id: "oldest", label: "Oldest", icon: <SortAsc className="w-3 h-3" /> },
    { id: "priority", label: "Priority", icon: <Award className="w-3 h-3" /> },
]

// CSS class groups
export const CT_CLASSES = {
    page: "min-w-0",
    header: "flex flex-wrap items-center justify-between gap-3 mb-5 md:min-h-14",
    titleWrapper: "min-w-0",
    title: "text-2xl font-bold text-ink flex items-center gap-2 whitespace-nowrap",
    subtitle: "text-xs md:text-sm text-gray-500 mt-1 ml-7 md:ml-8",
    sortContainer: "w-full md:w-auto",
    sortBox: "flex items-center justify-between bg-blue-200 p-3 md:p-3 rounded-xl shadow-sm border border-blue-100 w-full md:w-auto",
    filterLabel: "flex items-center gap-2 text-gray-700 font-medium",
    select: "px-2 py-1 md:px-3 md:py-2 border border-green-100 rounded-lg focus:ring-2 focus:ring-green-500 md:hidden text-xs md:text-sm",
    btnGroup: "hidden md:flex space-x-1 bg-green-50 p-1 rounded-lg ml-2 md:ml-3",
    btnBase: "px-2 py-1 md:px-3 md:py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1",
    btnActive: "bg-white text-green-700 shadow-sm border border-green-100",
    btnInactive: "text-gray-600 hover:text-green-700 hover:bg-green-100/50",
    list: "space-y-3",
    emptyState: "p-8 bg-card rounded-xl shadow-sm border border-line text-center",
    emptyIconWrapper: "w-12 h-12 md:w-16 md:h-16 bg-accent-soft rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4",
    emptyTitle: "text-base md:text-lg font-semibold text-gray-500 mb-2",
    emptyText: "text-xs md:text-sm text-gray-400",
}

// constants/cssClasses.js
export const layoutClasses = {
    container: "min-w-0",
    headerWrapper: "flex flex-wrap items-center justify-between gap-3 mb-5 md:min-h-14",
    sortBox: "flex items-center justify-between gap-3 bg-card pl-3 p-2 rounded-xl shadow-sm border border-line w-full md:w-auto",
    select: "px-3 py-2 bg-field text-ink border border-field-border rounded-lg md:hidden text-sm",
    tabWrapper: "hidden md:flex space-x-1 bg-field border border-line p-1 rounded-lg",
    tabButton: (active) =>
        `px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${active
            ? "bg-card text-accent shadow-sm"
            : "text-muted hover:text-accent"
        }`,
    addBox: "hidden md:block p-3 border-2 border-dashed border-field-border rounded-xl hover:border-accent transition-colors cursor-pointer mb-3 bg-card group",
    emptyState: "p-8 bg-card rounded-xl shadow-sm border border-line text-center",
    emptyIconBg: "w-16 h-16 bg-accent-soft rounded-full flex items-center justify-center mx-auto mb-4",
    emptyBtn: "px-4 py-2 bg-accent text-on-accent hover:bg-accent-hover rounded-lg text-sm font-medium transition-colors",
};


// TASK ITEM
// Menu options for task actions
export const MENU_OPTIONS = [
    { action: "edit", label: "Edit Task", icon: <Edit2 size={14} className="text-accent" /> },
    { action: "delete", label: "Delete Task", icon: <Trash2 size={14} className="text-danger" /> },
]

// CSS class groups for TaskItem
export const TI_CLASSES = {
    wrapper: "group flex items-start justify-between gap-3 px-4 py-3 rounded-xl shadow-sm bg-card border hover:shadow-md transition-shadow duration-300",

    leftContainer: "flex items-start gap-2 sm:gap-3 flex-1 min-w-0",

    completeBtn: "p-1 rounded-full hover:bg-field transition-colors duration-300",

    checkboxIconBase: "w-4 h-4 sm:w-5 sm:h-5",

    titleBase: "text-base font-medium truncate",

    priorityBadge: "text-xs px-2 py-0.5 rounded-full shrink-0",

    description: "text-sm text-muted truncate",

    subtasksContainer: "mt-3 sm:mt-4 space-y-2 sm:space-y-3 bg-field p-2 sm:p-3 rounded-lg border border-line",

    progressBarBg: "h-1.5 bg-accent-soft rounded-full overflow-hidden",

    progressBarFg: "h-full bg-accent transition-all duration-300",

    rightContainer: "flex flex-col items-end sm:flex-row-reverse sm:items-center gap-2 sm:gap-3 shrink-0",

    menuButton: "p-1 sm:p-1.5 hover:bg-field rounded-lg text-muted hover:text-ink transition-colors duration-200",

    menuDropdown: "absolute right-0 mt-1 w-40 sm:w-48 bg-card border border-line rounded-xl shadow-lg z-10 overflow-hidden",

    dateRow: "flex items-center gap-1.5 text-xs font-medium whitespace-nowrap",

    createdRow: "flex items-center gap-1.5 text-xs text-muted whitespace-nowrap",
}
// APP.JSX
const data = { name: 'John Doe' };
const user = {
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name || 'User')}&background=random`
};

