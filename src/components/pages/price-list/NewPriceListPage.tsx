import { useFormik } from "formik";
import * as Yup from "yup";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import FormCheckBox from "@/components/common/form-components/FormCheckBox.tsx";
import PriceListCountryLines from "@/components/pages/price-list/components/PriceListCountryLines.tsx";
import { toast } from "sonner";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { useNavigate } from "react-router-dom";
import { useFrappeCreateDoc } from "frappe-react-hooks";
import { PRICE_LIST_TAGS } from "@/consts/tag.consts.ts";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { PRICE_LIST } from "@/consts/methods.consts.ts";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import { useEffect, useRef } from "react";
import { htmlSanitizer } from "@/components/libs/libs";

const NewPriceListPage = () => {
    const navigate = useNavigate()

    const priceListCountryListRef = useRef<any>(null);

    const { showConfirmationDialog } = useConfirmationDialog()

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [PRICE_LIST_TAGS.PRICE_LIST]
    });
    const create = (values: any) => {
        toast.promise(createDoc("Price List", {
            countries: (priceListCountryListRef
                && priceListCountryListRef.current) ? priceListCountryListRef.current.countries :
                [], ...values
        }), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success(res: any) {
                const docName = res?.name
                const navigationPath = docName ? `/app/price-list/${docName}` : "/app/price-list"
                navigate(navigationPath, { replace: true })
                return "The item was successfully added";
            }
        });
    }

    const formik = useFormik({
        initialValues: {
            buying: false,
            selling: false,
            price_list_name: "",
            price_not_uom_dependent: false,
            currency: ""
        },
        validationSchema: Yup.object({
            price_list_name: Yup.string().required("Price list name is required"),
            currency: Yup.string().required("Currency is required"),
        }),
        onSubmit: (values) => {

            if (!values.selling || !values.buying) {
                toast.warning("Price List must be applicable for Buying or Selling")
                formik.setErrors({
                    selling: " ",
                    buying: " "
                })
                return
            }

            showConfirmationDialog({ onConfirm: () => create(values) })
        }
    });

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        const values = {
            buying: false,
            selling: false,
            price_list_name: "",
            price_not_uom_dependent: false,
            currency: "LKR"
        }
        formik.setValues(values)
        setInitialObj(formik.values)
    }, []);

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            buttonVariant: "default",
            isDisabled: !isChanged
        },
        {
            text: "Cancel",
            onClick: formik.resetForm,
            buttonVariant: "destructive"
        }
    ]

    return (
        <>
            <PageHeader enableBackButton isLoading={loading} title="Price List" subtitle="Stock" actions={pageActions} />

            <div className="grid grid-cols-1 lg:grid-cols-2">
                <Panel disabled={loading} title="Price list Information">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-3">
                            <FormInput label="Price List Name" name="price_list_name" formik={formik} isRequired />
                            <div className="grid grid-cols-2">
                                <FormCheckBox name="buying" label="Buying" formik={formik} />
                                <FormCheckBox name="selling" label="Selling" formik={formik} />
                            </div>
                        </div>
                        <div className="flex flex-col gap-3">
                            <FormDropDown method={PRICE_LIST.GET_CURRENCY_LIST} formik={formik} label="Currency"
                                name="currency"
                                isRequired />
                            <FormCheckBox name="price_not_uom_dependent" label="Price Not UOM Dependent"
                                formik={formik} />
                        </div>
                    </div>
                </Panel>
            </div>

            <div className="mt-3">
                <PriceListCountryLines ref={priceListCountryListRef} />
            </div>
        </>
    )
}

export default NewPriceListPage