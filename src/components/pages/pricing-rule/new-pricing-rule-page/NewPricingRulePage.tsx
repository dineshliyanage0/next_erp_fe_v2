import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { htmlSanitizer } from "@/components/libs/libs";
import { COMPANY, PRICING_RULE_METHODS } from "@/consts/methods.consts";
import { COMPANY_TAGS, PRICING_RULE_TAGS } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { useFrappeCreateDoc, useFrappeGetCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import ApplyOnTableComponent from "./components/ApplyOnTableComponent";
import DiscountOnOtherItem from "./components/DiscountOnOtherItem";
import GeneralInformation from "./components/GeneralInformation";
import PartyInformation from "./components/PartyInformation";
import PriceDiscountSchema from "./components/PriceDiscountSchema";


const NewPricingRulePage = () => {
    const navigate = useNavigate()

    const { data: companySettings } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)
    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [PRICING_RULE_TAGS.LIST]
    });

    const { showConfirmationDialog } = useConfirmationDialog()

    const company = get(companySettings, 'message.company')

    const formik = useFormik({
        initialValues: {
            disable: 0,
            selling: false,
            buying: false,
            apply_on: "Item Code",
            currency: "LKR"
        },
        validationSchema: Yup.object({
            title: Yup.string().required("Title is required"),
            apply_on: Yup.string().required("Apply on is required"),
            valid_from: Yup.string().required("Valid from  is required"),
            items: Yup.array().when('apply_on', {
                is: (apply_on: string) => apply_on === 'Item Code',
                then: (schema) => schema.min(1, 'At least one item is required').required('Items are required when Apply On is Item Code'),
                otherwise: (schema) => schema.notRequired()
            }),
            item_groups: Yup.array().when('apply_on', {
                is: (apply_on: string) => apply_on === 'Item Group',
                then: (schema) => schema.min(1, 'At least one item group is required').required('Items are required when Apply On is Item Group'),
                otherwise: (schema) => schema.notRequired()
            }),
        }),
        onSubmit: (values: any) => {

            toast.promise(createDoc("Pricing Rule", {
                ...values, company: company, has_priority: 1, priority: 1
            }), {
                loading: "Saving...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success(res: any) {
                    const docName = res?.name
                    if (docName) {
                        const navigationPath = `/app/pricing-rule/${docName}`
                        navigate(navigationPath, { replace: true })
                        return "Pricing Rule has been successfully created";
                    }
                }
            });
        }
    });

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: () => showConfirmationDialog({
                onConfirm: () => formik.submitForm()
            }),
            buttonVariant: "default",
        },
        {
            text: "Cancel",
            onClick: formik.resetForm,
            buttonVariant: "destructive"
        }
    ]


    return (
        <>
            <PageHeader enableBackButton isLoading={loading} title="Pricing Rule" subtitle="Accounting" actions={pageActions} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">

                <GeneralInformation formik={formik} />
                <ApplyOnTableComponent formik={formik} />
                <DiscountOnOtherItem formik={formik} />
                <PartyInformation formik={formik} />

                {/* <Panel title="Quantity and Amount">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <FormInput name="min_qty" label="Min Qty (As Per Stock UOM)" formik={formik} />
                        <FormInput name="min_amt" label="Min Amount" formik={formik} />
                        <FormInput name="max_qty" label="Max Qty (As Per Stock UOM)" formik={formik} />
                        <FormInput name="max_amt" label="Max Amount" formik={formik} />
                    </div>
                </Panel> */}

                <Panel title="Period Settings">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <FormInput type="date" name="valid_from" label="Valid From" formik={formik} isRequired />
                        <FormInput type="date" name="valid_upto" label="Valid Upto" formik={formik} />
                        <FormSearchableDropdown
                            label="Currency"
                            name="currency"
                            formik={formik}
                            swrKey={"new-pricing-rule-party-information-currency"}
                            swrConfig={{ revalidateIfStale: true }}
                            method={PRICING_RULE_METHODS.CURRENCY_LIST_DD}
                            methodBody={{}}
                        />
                    </div>
                </Panel>

                {/* <Panel title="Margin">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <FormDropDown label="Margin Type" name="margin_type" options={marginTypeOptions} formik={formik} />
                        <FormInput
                            helperText={get(formik.values, "margin_type") === "Percentage" ? "In percentag %" : "In amount"}
                            name="margin_rate_or_amount"
                            label="Margin Rate or Amount"
                            formik={formik}
                        />
                    </div>
                </Panel> */}

                <PriceDiscountSchema formik={formik} />
            </div>
        </>
    )
}

export default NewPricingRulePage

const marginTypeOptions = [
    { label: "Percentage", value: "Percentage" },
    { label: "Amount", value: "Amount" },
]