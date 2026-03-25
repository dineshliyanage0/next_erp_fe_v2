import FormCheckBox from "@/components/common/form-components/FormCheckBox"
import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import { Panel } from "@/components/common/panel/Panel"
import { COMMON_METHODS, PRICING_RULE_METHODS } from "@/consts/methods.consts"
import { get } from "lodash"
import { useEffect } from "react"

const PartyInformation = ({ formik }: any) => {
    const selling = get(formik.values, "selling")
    const buying = get(formik.values, "buying")
    const applicableFor = get(formik.values, "applicable_for")
    const applicableForOptions = getApplicableForOptions(selling, buying)
    const applyOnName = get(nameByApplicableFor, applicableFor)

    useEffect(() => {
        if (applicableFor == 'Customer') {
            formik.setFieldValue("customer_group", "")
            formik.setFieldValue("territory", "")
            formik.setFieldValue("supplier", "")
            formik.setFieldValue("supplier_group", "")
        }

        if (applicableFor == 'Customer Group') {
            formik.setFieldValue("customer", "")
            formik.setFieldValue("territory", "")
            formik.setFieldValue("supplier", "")
            formik.setFieldValue("supplier_group", "")
        }

        if (applicableFor == 'Territory') {
            formik.setFieldValue("customer", "")
            formik.setFieldValue("customer_group", "")
            formik.setFieldValue("supplier", "")
            formik.setFieldValue("supplier_group", "")
        }

        if (applicableFor == 'Supplier') {
            formik.setFieldValue("customer", "")
            formik.setFieldValue("customer_group", "")
            formik.setFieldValue("territory", "")
            formik.setFieldValue("supplier_group", "")
        }

        if (applicableFor == 'Supplier Group') {
            formik.setFieldValue("customer", "")
            formik.setFieldValue("customer_group", "")
            formik.setFieldValue("territory", "")
            formik.setFieldValue("supplier", "")
        }

    }, [applicableFor])

    if (selling || buying) {
        return (
            <Panel title="Party Information">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <FormCheckBox name="selling" label="Selling" formik={formik} />
                    <FormCheckBox name="buying" label="Buying" formik={formik} />
                    <FormDropDown
                        label="Applicable For"
                        name="applicable_for"
                        options={applicableForOptions}
                        formik={formik}
                    />

                    {
                        applicableFor && (
                            <FormSearchableDropdown
                                label={applicableFor}
                                name={applyOnName}
                                formik={formik}
                                swrKey={"view-pricing-rule-party-information-" + applicableFor}
                                swrConfig={{ revalidateIfStale: true }}
                                method={get(methodByApplicableFor, applicableFor)}
                                methodBody={get(methodBodyByApplicableFor, applicableFor)}
                            />
                        )
                    }
                </div>
            </Panel>
        )
    }
    return (
        <Panel title="Party Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormCheckBox name="selling" label="Selling" formik={formik} />
                <FormCheckBox name="buying" label="Buying" formik={formik} />
            </div>
        </Panel>
    )
}

export default PartyInformation

const nameByApplicableFor = {
    "Customer": "customer",
    "Customer Group": "customer_group",
    "Territory": "territory",
    "Supplier": "supplier",
    "Supplier Group": "supplier_group"
}

const getApplicableForOptions = (selling: Boolean, buying: Boolean) => {

    if (selling && buying) {
        return [
            { label: "Customer", value: "Customer" },
            { label: "Customer Group", value: "Customer Group" },
            { label: "Territory", value: "Territory" },
            { label: "Supplier", value: "Supplier" },
            { label: "Supplier Group", value: "Supplier Group" }
        ]
    }


    if (selling) {
        return [
            { label: "Customer", value: "Customer" },
            { label: "Customer Group", value: "Customer Group" },
            { label: "Territory", value: "Territory" }
        ]
    }

    if (buying) {
        return [
            { label: "Supplier", value: "Supplier" },
            { label: "Supplier Group", value: "Supplier Group" }
        ]
    }

}

const methodByApplicableFor = {
    "Customer": COMMON_METHODS.SEARCH,
    "Customer Group": PRICING_RULE_METHODS.CUSTOMER_GROUPS_DD,
    "Territory": PRICING_RULE_METHODS.TERRITORY_GROUPS_DD,
    "Supplier": COMMON_METHODS.SEARCH,
    "Supplier Group": COMMON_METHODS.SEARCH,
}

const methodBodyByApplicableFor = {
    "Customer": {
        doctype: "Customer",
        reference_doctype: "Pricing Rule",
        limit_page_length: 10,
        order_by: "name",
    },
    "Customer Group": {
    },
    "Territory": {
    },
    "Supplier": {
        doctype: "Supplier",
        reference_doctype: "Pricing Rule",
        limit_page_length: 10,
        order_by: "name",
    },
    "Supplier Group": {
        doctype: "Supplier Group",
        reference_doctype: "Pricing Rule",
        limit_page_length: 10,
        order_by: "name",
    }

}

