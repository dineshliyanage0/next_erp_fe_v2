export const docStatusFilterList = [
    { label: "Draft", value: 0 },
    { label: "Submitted", value: 1 },
    { label: "Cancelled", value: 2 },
]

export const enableDisableOptions = [
    { label: "Enable", value: 0 },
    { label: "Disable", value: 1 },
]



export const docStatusColorSchema: any = {
    0: "yellow",
    1: "green",
    2: "orange"
}

export const docStatusMapper: any = {
    0: 'Draft',
    1: 'Submitted',
    2: 'Cancelled'
}

export const reversedColorSchema: any = {
    "Yes": "red",
    "No": "green",
}


export const docStatusColorSchemaV2: any = {
    "Draft": "yellow",
    "To Bill": "blue",
    "Completed": "green",
    "Return Issued": "orange",
    "Cancelled": "orange",
    "Closed": "red",
    "To Receive and Bill": 'orange',
    "To Receive": 'pink',
    "Overdue": 'red',
    "Return": "pink",
    "Debit Note Issued": "orange",
    "Submitted": "green",
    "Paid": "green",
    "Partly Paid": "purple",
    "Unpaid": "gray",
    "Internal Transfer": "black",
    "To Deliver and Bill": "gray",
    "To Deliver": "indigo",
    "Fully Billed": 'green',
    "Not Billed": 'red',
    "Partly Billed": 'orange',
    "Returned": "blue",
    "Credit Note Issued": "orange",
    "Unpaid and Discounted": "blue",
    "Partly Paid and Discounted": "orange",
    "Overdue and Discounted": "gray"
}

export const invoiceStatusFilterList = [
    { label: "Draft", value: "Draft" },
    { label: "Return", value: "Return" },
    { label: "Credit Note Issued", value: "Credit Note Issued" },
    { label: "Submitted", value: "Submitted" },
    { label: "Paid", value: "Paid" },
    { label: "Partly Paid", value: "Partly Paid" },
    { label: "Unpaid", value: "Unpaid" },
    { label: "Unpaid and Discounted", value: "Unpaid and Discounted" },
    { label: "Partly Paid and Discounted", value: "Partly Paid and Discounted" },
    { label: "Overdue and Discounted", value: "Overdue and Discounted" },
    { label: "Overdue", value: "Overdue" },
    { label: "Cancelled", value: "Cancelled" },
    { label: "Internal Transfer", value: "Internal Transfer" },
]

export const yesNoColorSchema: any = {
    "Yes": 'green',
    "No": 'red',
}

export const yesNoColorSchemaV2: any = {
    1: 'green',
    0: 'red',
}

export const yesNoColorSchemaV3: any = {
    1: 'red',
    0: 'green',
}

export const trueFalseTypoMapper: any = {
    0: "No",
    1: "Yes"
}

export const UOM = [
    {
        label: "Litre", value: "Litre"
    },
    {
        label: "Nos", value: "Nos"
    },
    {
        label: "Drum", value: "Drum"
    },
    {
        label: "Can (20L)", value: "Can (20L)"
    },
    {
        label: "Pack-6", value: "Pack-6"
    }
]

export const buyAndSellColorSchema: any = {
    1: 'purple',
    0: 'green',
}

export const buyAndSellStatusMapper: any = {
    1: 'Buying',
    0: 'Selling',
}

export const paidUnpaidOptions = [
    {
        "label": "Paid",
        "value": "Paid"
    },
    {
        "label": "Unpaid",
        "value": "Unpaid"
    },
    {
        "label": "Partly Paid",
        "value": "Partly Paid"
    },
    {
        "label": "Overdue",
        "value": "Overdue"
    },
    //     {
    //     "label":"Draft",
    //     "value":"Draft"
    // },
    // {
    //     "label":"Submitted",
    //     "value":"Submitted"
    // }
]


export const yesNoOptions: any = [
    { "label": "Yes", "value": 1 },
    { "label": "No", "value": 0 }
]

export const yesNoOptionsV2: any = [
    { "label": "Yes", "value": "Yes" },
    { "label": "No", "value": "No" }
]

export const yesNoOptionsV3: any = [
    { "label": "Yes", "value": 0 },
    { "label": "No", "value": 1 }
]

export const YES_NO_TEXT_COLOR_SCHEMA: any = {
    'Yes': 'green',
    'No': 'red'
}

export const workOrderStatusSchema: any = {
    "Not Started": 'red',
    "Completed": 'green',
    "Closed": 'blue',
    "Draft": "yellow",
    "Cancelled": "orange",
}

export const creditLimitApprovalsStatusSchema: any = {
    "Pending": 'yellow',
    "Approved": 'green',
    "Rejected": 'red'
}

export const modeofPaymentStatusColorSchema: any = {
    1: 'blue',
    0: 'red',
}

export const modeofPaymentStatusMapper: any = {
    1: "Enabled",
    0: "Disabled"
}