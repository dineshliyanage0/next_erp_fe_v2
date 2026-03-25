import FormDropDown from "@/components/common/form-components/FormDropDown"
import FormInput from "@/components/common/form-components/FormInput"
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown"
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog"
import { useObjChange } from "@/components/hooks/useObjChange"
import { useSwrKey } from "@/components/hooks/useSwrKey"
import { htmlSanitizer } from "@/components/libs/libs"
import { PRICING_RULE_METHODS } from "@/consts/methods.consts"
import { PRICING_RULE_TAGS } from "@/consts/tag.consts"
import { useFormik } from "formik"
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks"
import _, { cloneDeep, get } from "lodash"
import { Loader } from "lucide-react"
import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import * as Yup from "yup"
import ApplyOnTableComponent from "./components/ApplyOnTableComponent"
import DiscountOnOtherItem from "./components/DiscountOnOtherItem"
import GeneralInformation from "./components/GeneralInformation"
import PartyInformation from "./components/PartyInformation"
import PriceDiscountSchema from "./components/PriceDiscountSchema"

const ViewPricingRulePage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()
    const swrKey: any = useSwrKey(PRICING_RULE_TAGS.VIEW, id)

    const {
        data,
        isLoading
    } = useFrappeGetCall(PRICING_RULE_METHODS.GET_DOCUMENT, { id }, id ? swrKey : null)

    const { deleteDoc, loading } = useFrappeDeleteDoc({ invalidateKeys: [PRICING_RULE_TAGS.LIST] })
    const { updateDoc } = useFrappeUpdateDoc()

    const _data = get(data, 'message', {})

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(updateDoc("Pricing Rule", id, values), {
                loading: "Updating...",
                error: (error: any) => {
                    const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                    return htmlSanitizer(err_msg?.message || "An error occurred");
                },
                success() {
                    keyInvalidator([swrKey, PRICING_RULE_TAGS.LIST])
                    return "Pricing Rule has been updated successfully";
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        hideConfirmationDialog()
        toast.promise(deleteDoc("Pricing Rule", id), {
            loading: "Deleting...",
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success() {
                keyInvalidator([swrKey, PRICING_RULE_TAGS.LIST])
                navigate("/app/pricing-rule")
                return "Pricing Rule has been deleted successfully";
            }
        });
    }

    const formik = useFormik({
        initialValues: {},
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
        onSubmit: values => showConfirmationDialog({
            onConfirm: () => onUpdateDoc(values),
            description: "Are you sure, You want to update this document?"
        })
    })

    const pureFormikValues = removeForMetaKeys(formik.values)
    const { isChanged, setInitialObj } = useObjChange(pureFormikValues)

    useEffect(() => {
        if (!_.isEmpty(_data)) {
            const modifiedData = removeForMetaKeys(_data)
            formik.setValues(modifiedData)
            setInitialObj(modifiedData)
        }
    }, [_data, isLoading])

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isDisabled: !isChanged,
            buttonVariant: "default"
        },
        {
            text: "Delete",
            onClick: () => showConfirmationDialog({
                onConfirm: () => onDeleteDoc(),
                description: "Are you sure, You want to delete this document?"
            }),
            buttonVariant: "destructive"
        }
    ]

    if (isLoading) {
        return (
            <div className={"h-full flex justify-center items-center"}>
                <Loader className="mx-auto animate-spin" />
            </div>
        )
    }

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={isLoading || loading} title={id ?? "___"} subtitle="Pricing Rule"
                actions={pageActions} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <GeneralInformation formik={formik} />
                <ApplyOnTableComponent formik={formik} />
                <DiscountOnOtherItem formik={formik} />
                <PartyInformation formik={formik} />

                {/* <Panel title="Quantity and Amount">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <FormInput min={0} name="min_qty" label="Min Qty (As Per Stock UOM)" formik={formik} />
                        <FormInput min={0} name="min_amt" label="Min Amount" formik={formik} />
                        <FormInput min={0} name="max_qty" label="Max Qty (As Per Stock UOM)" formik={formik} />
                        <FormInput min={0} name="max_amt" label="Max Amount" formik={formik} />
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
                            swrKey={"view-pricing-rule-party-information-currency"}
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
                            helperText={get(formik.values, "margin_type") === "Percentage" ? "In percentage %" : "In amount"}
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

export default ViewPricingRulePage

const marginTypeOptions = [
    { label: "Percentage", value: "Percentage" },
    { label: "Amount", value: "Amount" },
]

function removeForMetaKeys(obj: any) {
    if (!obj || typeof obj !== 'object') {
        return {}
    }

    Object.keys(obj)?.forEach(key => {
        if (key.includes('meta') || obj[key] === null || obj[key] === undefined || obj[key] === '' ||
            (Array.isArray(obj[key]) && obj[key].length === 0) ||
            (typeof obj[key] === 'object' && obj[key] !== null && Object.keys(obj[key]).length === 0)) {
            delete obj[key];
        }
    });

    return obj;
}
