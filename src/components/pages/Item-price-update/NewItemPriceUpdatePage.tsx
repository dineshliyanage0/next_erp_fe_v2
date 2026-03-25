import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import { useLoading } from "@/components/common/form-components/hooks/useLoading.tsx";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { COMMON } from "@/consts/methods.consts.ts";
import { ITEM_PRICE_UPDATE_TAGS } from "@/consts/tag.consts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const NewItemPriceUpdatePage = () => {
    const navigate = useNavigate()
    const { hideLoading, showLoading } = useLoading();

    const { createDoc, loading, } = useFrappeCreateDoc();

    const create = (values: any) => {
        showLoading();
        toast.promise(createDoc("Item Price Update", values), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success(res: any) {
                const docName = res?.name
                const navigationPath = docName ? `/app/update-item-price/${docName}` : "/app/update-item-price"
                navigate(navigationPath, { replace: true })
                keyInvalidator([ITEM_PRICE_UPDATE_TAGS.LIST,'item-price-list-'])
                return "Item price update document has been created successfully";
            },
            finally() {
                hideLoading();
            },
        });
    }

    const formik = useFormik({
        initialValues: {
        } as any,
        validationSchema: Yup.object({
            type: Yup.string().required("Type is required"),
            posting_date: Yup.string().required("Posting Date is required"),
            item: Yup.string().required("Item is required"),
            new_price: Yup.number().required("New Price is required").positive("New Price must be a positive number")
                .min(0, "New Price must be greater than or equal to 0")
        }),
        onSubmit: create
    });

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: "default"
        },
        {
            text: "Cancel",
            onClick: formik.resetForm,

            buttonVariant: "destructive"
        }
    ]

    return (
        <>
            <PageHeader enableBackButton isLoading={loading} title="Item Price Update" subtitle="Stock" actions={pageActions} />

            <Panel disabled={loading} title={"Basic Information"}>
                <div className="grid grid-cols-4 gap-3">
                    <FormDropDown label="Type" name="type" formik={formik} options={types}
                        isRequired />
                    <FormInput type="date" label="Posting Date" name="posting_date" formik={formik} isRequired />
                    <FormSearchableDropdown method={COMMON.SEARCH} methodBody={{
                        doctype: "Item",
                        ignore_user_permissions: 0,
                        reference_doctype: "Item Price",
                        page_length: 10
                    }} swrKey={ITEM_PRICE_UPDATE_TAGS.ITEM_PRICE_UPDATE_ITEM_DD} options={[]} label="Item" name="item"
                        formik={formik} isRequired swrConfig={{ revalidateIfStale: true }} />
                    <FormInput type="number" label="New Price" name="new_price" formik={formik} isRequired />
                </div>
            </Panel>
        </>
    )
}

export const types: Array<any> = [
    { label: "Standard Selling", value: "Standard Selling" },
    { label: "Standard Buying", value: "Standard Buying" }
]

export default NewItemPriceUpdatePage