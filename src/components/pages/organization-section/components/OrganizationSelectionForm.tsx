import FormInput from "@/components/common/form-components/FormInput";
import { useLoading } from "@/components/common/form-components/hooks/useLoading";
import { Button } from "@/components/ui/button";
import { ORGANIZATION } from "@/consts/methods.consts";
import { cn } from "@/lib/utils";
import { useLocalStorage } from "@uidotdev/usehooks";
import { useFormik } from "formik";
import { get, size } from "lodash";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> {
}


const OrganizationSelectionForm = ({ className, ...props }: UserAuthFormProps) => {
    const navigate = useNavigate();
    const [storeValue, setStoreValue] = useLocalStorage("organization_details", null);
    const { isLoading, hideLoading, showLoading } = useLoading()

    const formik = useFormik({
        initialValues: {
            code: localStorage.getItem("organization_code"),
        },
        validationSchema: Yup.object({
            code: Yup.string().required("Code is required"),
        }),
        onSubmit: (values: any) => {
            showLoading();
            fetch(ORGANIZATION.GET, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(values)
            }).then(async (res: any) => {
                const _data = await res.json()
                const data = get(_data, 'message')
                if (size(data) > 0 && get(data, 'title') && get(data, 'url') && get(data, 'code')) {
                    setStoreValue(data)
                }
                else {
                    toast.error('Organization title , code or url is missing')
                }
            }).catch((error: any) => {
                toast.error('Something went wrong')
                console.log(error)
            }).finally(() => {
                hideLoading();
            })
        }
    });

    useEffect(() => {
        if (get(storeValue, 'url') && get(storeValue, 'code') && get(storeValue, 'title')) {
            navigate('/login')
        }
    }, [storeValue])

    return (
        <>
            <div className={cn("grid gap-6", className)} {...props}>
                <form onSubmit={formik.handleSubmit} className="grid gap-3">
                    <div className="grid gap-3">
                        <FormInput label="Organization Code" isRequired={true} placeholder="" name="code" formik={formik}
                            type="text" isDisabled={isLoading} />
                    </div>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Submit
                    </Button>
                </form>

            </div>
        </>
    )
}

export default OrganizationSelectionForm