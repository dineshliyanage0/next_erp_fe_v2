import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import { Panel } from "@/components/common/panel/Panel"
import { COMMON_METHODS, PRICING_RULE_METHODS } from "@/consts/methods.consts"
import { get } from "lodash"
import { useEffect } from "react"

const DiscountOnOtherItem = ({ formik }: any) => {
    const mixedConditions = get(formik.values, "mixed_conditions")
    const applyOn = get(formik.values, "apply_on")
    const applyRuleOnOther = get(formik.values, "apply_rule_on_other")

    useEffect(() => {
        if (mixedConditions || applyOn == "Transaction") {
            formik.setFieldValue("apply_rule_on_other", "")
        }
    }, [mixedConditions, applyOn])

    useEffect(() => {
        if (applyRuleOnOther == "Item Group") {
            formik.setFieldValue("other_item_code", "")
            return
        }

        if (applyRuleOnOther == "Item Code") {
            formik.setFieldValue("other_item_group", "")
            return
        }

    }, [applyRuleOnOther])

    if (mixedConditions || applyOn == "Transaction") {
        return (
            <></>
        )
    }

    return (
        <Panel title="Discount on Other Item">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormDropDown
                    isDisabled={true}
                    label="Apply Rule On Other"
                    name="apply_rule_on_other"
                    options={otherOptions}
                    formik={formik}
                />
                {
                    applyRuleOnOther &&
                    (
                        <FormSearchableDropdown
                            isDisabled={true}
                            itemRenderer={item =>
                                applyRuleOnOther == 'Item Code' ? item.label : item.value
                            }

                            label={applyRuleOnOther}
                            name={get(nameByApplyRule, applyRuleOnOther)}
                            formik={formik}
                            swrKey={applyRuleOnOther ? "pricing-rule-discount-on-other" + applyRuleOnOther : undefined}
                            swrConfig={{ revalidateIfStale: true }}
                            method={get(methodByApplyRule, applyRuleOnOther)}
                            methodBody={get(filtersByRule, applyRuleOnOther)}
                        />
                    )
                }
            </div>
        </Panel >
    )

}

export default DiscountOnOtherItem

const otherOptions = [
    { label: "Item Group", value: "Item Group" },
    { label: "Item Code", value: "Item Code" }
]

const nameByApplyRule = {
    "Item Code": "other_item_code",
    "Item Group": "other_item_group"
}

const methodByApplyRule = {
    "Item Code": COMMON_METHODS.SEARCH,
    "Item Group": PRICING_RULE_METHODS.ITEM_GROUPS_DD
}

const filtersByRule: any = {
    "Item Code": {
        doctype: "Item",
        reference_doctype: "Pricing Rule",
        limit_page_length: 10,
        order_by: "name",
    },
    "Item Group": {
        doctype: "Item Group",
        reference_doctype: "Pricing Rule",
        limit_page_length: 10,
        order_by: "name",
    }
}