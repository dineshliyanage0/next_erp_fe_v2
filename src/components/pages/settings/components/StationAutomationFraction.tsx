import FormCheckBox from "@/components/common/form-components/FormCheckBox";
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

const StationAutomationFraction = () => {
    const { data, isLoading, isValidating } = useFrappeGetCall(COMPANY.GET_SETTINGS,
        {},
        COMPANY_TAGS.GET_STATION_AUTOMATION_SETTINGS)

    const { call: update, loading } = useFrappePostCall(COMPANY.UPDATE_STATION_AUTOMATIONS)

    const settings = get(data, "message", {})
    const isSettingsLoading = isLoading || isValidating

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
        }),
        onSubmit: (values: any) => {
            toast.promise(update(values), {
                loading: "Saving...",
                success() {
                    keyInvalidator([COMPANY_TAGS.GET_STATION_AUTOMATION_SETTINGS, COMPANY_TAGS.GET_SETTINGS])
                    formik.resetForm()
                    return "Station automations updated successfully!"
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
                <h3 className="text-lg font-medium">Station Automations</h3>
                <p className="text-sm text-muted-foreground">
                    Configure your station automation settings below. Accurate and up-to-date information is essential
                </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
                <div className="grid grid-cols-3 gap-3">

                    {get(settings, "fuel_station") ?
                        <FormCheckBox
                            isDisabled={isSettingsLoading}
                            label="Use Vehicle Owner as Customer for Sales Invoices"
                            name="use_vehicle_owner_as_customer_for_sales_invoices"
                            formik={formik}
                        />
                        : <></>
                    }

                    {get(settings, "service_station") ?
                        <FormCheckBox
                            isDisabled={isSettingsLoading}
                            label="Use Vehical Owner as Customer for Service Invoices"
                            name="user_vehical_owner_as_customer_for_service_invoices"
                            formik={formik}
                        />
                        : <></>
                    }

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

export default StationAutomationFraction;