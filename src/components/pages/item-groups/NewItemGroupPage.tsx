import FormDropDown from "@/components/common/form-components/FormDropDown.tsx";
import FormInput from "@/components/common/form-components/FormInput.tsx";
import { useLoading } from "@/components/common/form-components/hooks/useLoading.tsx";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { htmlSanitizer } from "@/components/libs/libs";
import { ITEM_MASTER } from "@/consts/methods.consts.ts";
import { ITEM_GROUP_TAGS, PUMP_TAG } from "@/consts/tag.consts.ts";
import { useFormik } from "formik";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeCreateDoc } from "frappe-react-hooks";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

const NewItemGroupPage = () => {
    const navigate = useNavigate()
    const { isLoading, hideLoading, showLoading } = useLoading();

    const { createDoc, loading } = useFrappeCreateDoc({
        invalidateKeys: [ITEM_GROUP_TAGS.ITEM_GROUP]
    });

    const create = (values: any) => {
        showLoading();
        toast.promise(createDoc("Item Group", values), {
            loading: "Saving...",
            error: (error: Error) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success(res: any) {
                const docName = res?.name
                const navigationPath = docName ? `/app/item-group/${docName}` : "/app/item-group";
                keyInvalidator([PUMP_TAG.ITEM])
                navigate(navigationPath, { replace: true })
                return "The item group has been created successfully!";
            },
            finally() {
                hideLoading();
            },
        });
    }

    const formik = useFormik({
        initialValues: {
            item_group_name: "",
            parent_item_group: "",
        } as any,
        validationSchema: Yup.object({
            item_group_name: Yup.string().required("Item group name is required"),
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

    return (
        <>
            <PageHeader enableBackButton isLoading={isLoading || loading} title="Item Group" subtitle="Stock"
                actions={pageActions} />

            <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                    <Panel disabled={isLoading || loading} title={"Item Information"}
                        classNames="grid grid-cols-2 gap-3">
                        <FormInput label="Item Group Name" name="item_group_name" formik={formik} isRequired />
                        <FormDropDown method={ITEM_MASTER.GET_ITEM_GROUP_LIST} label="Item Group" name="parent_item_group" formik={formik} />
                    </Panel>
                </div>
            </div>
        </>
    )
}

export default NewItemGroupPage;