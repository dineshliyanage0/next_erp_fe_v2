import FormCheckBox from "@/components/common/form-components/FormCheckBox"
import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import { Panel } from "@/components/common/panel/Panel"
import { COMMON_METHODS, COMPANY } from "@/consts/methods.consts"
import { COMPANY_TAGS } from "@/consts/tag.consts"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get } from "lodash"
import { useEffect } from "react"

const GeneralInformation = ({ formik }: any) => {
    const { apply_on: applyOn } = get(formik, "values")

    useEffect(() => {
        formik.setFieldValue("warehouse", "")
    }, [applyOn])

    const { data: companySettings } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)
    const company = get(companySettings, 'message.company')

    return (
        <Panel title="General Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormInput label="Title" name="title" formik={formik} isRequired />
                <FormDropDown label="Apply On" name="apply_on" options={applyOnOptions} formik={formik} isRequired />
                {
                    applyOn !== 'Transaction' && (
                        <FormSearchableDropdown
                            isDisabled={true}
                            label="Warehouse"
                            name="warehouse"
                            formik={formik}
                            swrKey={company ? "pricing-rule-warehouse" : undefined}
                            swrConfig={{ revalidateIfStale: true }}
                            method={COMMON_METHODS.SEARCH}
                            methodBody={{
                                doctype: "Warehouse",
                                reference_doctype: "Pricing Rule",
                                filters: JSON.stringify([["company", "in", ["", company]]]),
                                limit_page_length: 10,
                                order_by: "name",
                            }}
                        />
                    )
                }
                <FormDropDown
                    label="Disabled"
                    name="disable"
                    options={[{ "label": "Yes", "value": 1 }, { "label": "No", "value": 0 }]}
                    formik={formik}
                />

                {
                    applyOn !== 'Transaction' && (
                        <FormCheckBox isDisabled={true} name="mixed_conditions" label="Mixed Conditions" formik={formik} />
                    )
                }
                <div className="flex items-end">
                    <FormCheckBox isDisabled={true} name="is_cumulative" label="Is Cumulative" formik={formik} />
                </div>
                <FormCheckBox isDisabled={true} name="coupon_code_based" label="Coupon Code Based" formik={formik} />
            </div>
        </Panel>
    )
}

export default GeneralInformation


const applyOnOptions = [
    { label: "Item Code", value: "Item Code" },
    { label: "Item Group", value: "Item Group" },
    // { label: "Transaction", value: "Transaction" }
]
