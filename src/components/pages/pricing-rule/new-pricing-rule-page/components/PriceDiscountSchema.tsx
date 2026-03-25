import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { Panel } from "@/components/common/panel/Panel";
import { COMMON_METHODS, PRICING_RULE_METHODS } from "@/consts/methods.consts";
import { useEffect } from "react";

const PriceDiscountSchema = ({ formik }: any) => {
    const { rate_or_discount: rateOrDiscountType, apply_on: applyOn, selling, buying } = formik.values;

    useEffect(() => {
        formik.setFieldValue("apply_discount_on", "")
    }, [applyOn])

    useEffect(() => {
        formik.setFieldValue("apply_discount_on", "")
        formik.setFieldValue("rate", "")
        formik.setFieldValue("for_price_list", "")
        formik.setFieldValue("discount_amount", "")
        formik.setFieldValue("discount_percentage", "")
    }, [rateOrDiscountType])

    return (
        <Panel title="Price Discount Scheme">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormDropDown
                    label="Rate or Discount"
                    name="rate_or_discount"
                    options={rateOrDiscountOptions}
                    formik={formik}
                />
                {
                    rateOrDiscountType === "Rate" && (
                        <FormInput key="rate" name="rate" label="Rate" formik={formik} />
                    )
                }
                {
                    rateOrDiscountType === "Discount Percentage" && (
                        <FormInput
                            name="discount_percentage"
                            label="Discount Percentage"
                            formik={formik} />
                    )
                }
                {
                    rateOrDiscountType === "Discount Amount" && (
                        <FormInput
                            name="discount_amount"
                            label="Discount Amount"
                            formik={formik} />
                    )
                }
                {
                    rateOrDiscountType !== "Rate" && applyOn === "Transaction" && (
                        <FormDropDown
                            label="Apply Discount On"
                            name="apply_discount_on"
                            options={applyDiscountOnOptions}
                            formik={formik}
                        />
                    )
                }
                {
                    rateOrDiscountType && rateOrDiscountType !== "Rate" && (
                        <FormDropDown
                            label="For Price List"
                            name="for_price_list"
                            formik={formik}
                            swrKey={"new-pricing-rule-price-list" + selling + buying}
                            swrConfig={{ revalidateIfStale: true }}
                            method={PRICING_RULE_METHODS.GET_PRICE_LIST}
                            methodBody={{
                                "selling": selling ? 1 : 0,
                                "buying": buying ? 1 : 0,
                            }}
                        />
                    )
                }

            </div>
        </Panel>
    );
}

export default PriceDiscountSchema;


const rateOrDiscountOptions = [
    { label: "Rate", value: "Rate" },
    { label: "Discount Percentage", value: "Discount Percentage" },
    { label: "Discount Amount", value: "Discount Amount" },
]

const applyDiscountOnOptions = [
    { label: "Grand Total", value: "Grand Total" },
    { label: "Net Total", value: "Net Total" }
]
