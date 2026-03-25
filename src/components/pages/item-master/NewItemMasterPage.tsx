import FormCheckBox from "@/components/common/form-components/FormCheckBox.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormSearchableDropdown from "@/components/common/form-components/FormSearchableDropdown";
import FormTextArea from "@/components/common/form-components/FormTextArea.tsx";
import { useLoading } from "@/components/common/form-components/hooks/useLoading.tsx";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { ASSETS, COMMON_METHODS, ITEM_MASTER } from "@/consts/methods.consts.ts";
import { ITEM_MASTER_TAGS, PUMP_TAG, SEARCH_TAGS } from "@/consts/tag.consts.ts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { get } from "lodash";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const NewItemMasterPage = () => {
    const navigate = useNavigate()
    const { isLoading, hideLoading, showLoading } = useLoading();

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [ITEM_MASTER_TAGS.ITEM_MASTER_LIST]
    });

    const create = (values: any) => {
        showLoading();
        toast.promise(createDoc("Item", values), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success(res: any) {
                const docName = res?.name
                const navigationPath = docName ? `/app/item-master/${docName}` : "/app/item-master"
                keyInvalidator([PUMP_TAG.ITEM])
                navigate(navigationPath, { replace: true })
                return "The item has been created successfully!";
            },
            finally() {
                hideLoading();
            },
        });
    }

    const formik = useFormik({
        initialValues: {
            item_group: "",
            stock_uom: "Nos",
            is_stock_item: 1
        } as any,
        validationSchema: Yup.object({
            item_code: Yup.string()
                .required("Item Code is required")
                .matches(/^[^/]*$/, "Item Code should not contain '/'"),

            item_name: Yup.string()
                .required("Item Name is required")
                .matches(/^[^/]*$/, "Item Name should not contain '/'"),

            item_group: Yup.string().required("Item Group is required"),
            stock_uom: Yup.string().required("Unit of Measure is required"),
            asset_account: Yup.string()
                .when("is_fixed_asset", {
                    is: true,
                    then: (schema) => schema.required("Asset Account is required"),
                    otherwise: (schema) => schema.notRequired(),
                }),
            expense_account: Yup.string()
                .when("custom_is_service_item", {
                    is: true,
                    then: (schema) => schema.required("Expense Account is required"),
                    otherwise: (schema) => schema.notRequired(),
                }),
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
            text: "Reset",
            onClick: () => {
                formik.resetForm()
            },
            buttonVariant: "destructive"
        }
    ]

    const isStockItem = get(formik, 'values.is_stock_item')
    const isFixedAsset = get(formik, 'values.is_fixed_asset')
    const serviceItem = get(formik, 'values.custom_is_service_item')

    useEffect(() => {
        if (isStockItem) {
            formik.setFieldValue('is_fixed_asset', 0)
            formik.setFieldValue('custom_is_service_item', 0)
        }
    }, [isStockItem])

        useEffect(() => {
        if (serviceItem) {
            formik.setFieldValue('is_fixed_asset', 0)
            formik.setFieldValue('is_stock_item', 0)
        }
    }, [serviceItem])

    useEffect(() => {
        if (isFixedAsset) {
            formik.setFieldValue('custom_is_service_item', 0)
            formik.setFieldValue('is_stock_item', 0)
        }

        if (!isFixedAsset) {
            formik.setFieldValue('is_grouped_asset', 0)
        }
    }, [isFixedAsset])

    return (
        <>
            <PageHeader enableBackButton isLoading={isLoading || loading} title="Item Master" subtitle="Stock"
                actions={pageActions} />

            <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                    <Panel disabled={isLoading || loading} title={"Item Information"}
                        classNames="grid grid-cols-2 gap-3">
                        <FormInput label="Item Code" name="item_code" formik={formik} isRequired />
                        <FormInput label="Item Name" name="item_name" formik={formik} isRequired />
                        <FormDropDown method={ITEM_MASTER.GET_ITEM_GROUP_LIST} label="Item Group" name="item_group" formik={formik} />
                        <FormSearchableDropdown
                            label="Default Unit of Measure"
                            name="stock_uom"
                            formik={formik}
                            method={COMMON_METHODS.SEARCH}
                            swrKey={SEARCH_TAGS.UOM}
                            methodBody={{
                                doctype: "UOM"
                            }}
                            isRequired />
                        <FormTextArea label="Description" name="description" formik={formik} />
                        <div className=" grid grid-cols-3 gap-3">
                            <div>
                                <FormCheckBox classNames="mt-5" label="Maintain Stock" name="is_stock_item" formik={formik} />
                                {/* {Boolean(isFixedAsset) && <FormCheckBox classNames="mt-5" label="Grouped Asset" name="is_grouped_asset" formik={formik} />} */}
                            </div>
                            {/* <div>
                                <FormCheckBox classNames="mt-5" label="Fixed Asset" name="is_fixed_asset" formik={formik} />
                            </div>
                            <div>
                                <FormCheckBox classNames="mt-5" label="Service Item" name="custom_is_service_item" formik={formik} />
                            </div> */}
                        </div>
                        {/* {
                            Boolean(isFixedAsset) && <FormSearchableDropdown
                                label="Asset Account"
                                name="asset_account"
                                formik={formik}
                                method={ASSETS.GET_ACCOUNT_LIST}
                                swrKey={'asset-accounts'}
                                methodBody={{
                                }}
                                isRequired />
                        }
                        {
                            Boolean(serviceItem) && <FormSearchableDropdown
                                label="Expense Account"
                                name="expense_account"
                                formik={formik}
                                method={ITEM_MASTER.GET_ACCOUNTS_FOR_SERVICE_ITEMS}
                                swrKey={'expense-accounts'}
                                methodBody={{
                                }}
                                isRequired />
                        } */}
                    </Panel>
                </div>

                <Panel disabled={isLoading || loading} title={"Extra Information"}>
                    <FormInput label="Standard Selling Rate" name="standard_rate" formik={formik} />
                </Panel>
            </div>
        </>
    )
}

export default NewItemMasterPage