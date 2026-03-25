import FormInput from "@/components/common/form-components/FormInput";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import { Button } from "@/components/ui/button";
import { COMPANY } from "@/consts/methods.consts";
import { COMPANY_TAGS } from "@/consts/tag.consts";
import { Separator } from "@radix-ui/react-dropdown-menu";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import * as Yup from "yup";

const CompanySettingFraction = () => {
    const { data, isLoading, isValidating } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)
    const { call: update, loading } = useFrappePostCall(COMPANY.UPDATE_SETTINGS)

    const settings = get(data, "message", {})
    const isSettingsLoading = isLoading || isValidating

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            company_name: Yup.string().required("Company name is required"),
            phone: Yup.string().required("Phone number is required"),
            address: Yup.string().required("Address is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(update(values), {
                loading: "Saving...",
                success() {
                    keyInvalidator([COMPANY_TAGS.GET_SETTINGS])
                    formik.resetForm()
                    return "Settings updated successfully!"
                },
                error: "An error occurred"
            })
        },
    })

    useEffect(() => {
        if (settings) {
            formik.setValues(settings)
        }
    }, [JSON.stringify(settings)])

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Company Settings</h3>
                <p className="text-sm text-muted-foreground">
                    Keep your company information current using the options below. <br /> Ensuring accurate and up-to-date information is crucial, as it will be used in all print templates.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
                <div className="grid grid-cols-3 gap-3">
                    <FormInput isDisabled={isSettingsLoading} label="Company Name" isRequired name="company_name" formik={formik} />
                    <FormInput isDisabled={isSettingsLoading} label="Slogan" name="description" formik={formik} />
                    <FormInput isDisabled={isSettingsLoading} label="Contact Person" name="contact_person" formik={formik} />
                    <FormInput isDisabled={isSettingsLoading} isRequired label="Phone" name="phone" formik={formik} />
                    <FormInput isDisabled={isSettingsLoading} label="Email" name="email" formik={formik} />
                    <FormInput isDisabled={isSettingsLoading} label="Fax" name="fax" formik={formik} />
                    <FormTextArea isDisabled={isSettingsLoading} isRequired label="Address" name="address" formik={formik} />
                    <FormInput isDisabled={isSettingsLoading} label="Website" name="website" formik={formik} />
                    <FormInput isDisabled={isSettingsLoading} label="Tax Reg. No." name="tax_id" formik={formik} />
                    <div className="col-span-3 flex items-center gap-3 justify-end">
                        <Button size={"sm"} disabled={false} onClick={formik.submitForm} className="flex gap-2" type="submit">
                            {loading && <LoaderIcon className="animate-spin" />}
                            Save changes
                        </Button>
                    </div>
                </div>
            </div>
            <Separator />
        </div>
    );
};

export default CompanySettingFraction;