import { useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";

const CreditLimitApproveViaEmail = () => {
    const { key } = useParams()
    const [searchParams] = useSearchParams();
    const type = searchParams.get("type")
    const [res, setRes] = useState({})
    const [error, setError] = useState("")
    const { call: executeAction, loading } = useFrappePostCall('ro_dist.api.credit_limit_approval.execute_action_via_email')

    useEffect(() => {
        executeAction({
            key,
            type
        }).then((res: any) => {
            setRes(res.message)
        }).catch((error: any) => {
            setError(error)
        })

        return () => { }
    }, [key])

    let contentMarkUp = <></>

    if (error) {
        contentMarkUp = errorMarkUp
    }

    if (loading) {
        contentMarkUp = loadingMarkUp

    }

    if (res && get(res, 'status') == 2) {
        contentMarkUp = <>timeout</>
    }

    if (res && get(res, 'status') == 0) {
        contentMarkUp = approvedMarkUp

    }

    if (res && get(res, 'status') == 1) {
        contentMarkUp = rejectedMarkUp
    }

    if (res && get(res, 'status') == 3) {
        contentMarkUp = <MessageComponent data={res} />
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 text-center">
                {contentMarkUp}
            </div>
        </div>
    );
}

export default CreditLimitApproveViaEmail


const loadingMarkUp = (

    <div className="flex flex-col items-center space-y-4">
        <svg
            className="animate-spin h-10 w-10 text-blue-500"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
        >
            <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
            ></circle>
            <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
            ></path>
        </svg>
        <p className="text-gray-600 text-sm md:text-base">
            Processing .....
        </p>
    </div>
)

const errorMarkUp = (
    <div className="flex flex-col items-center space-y-4">
        <div className="bg-red-100 p-3 rounded-full">
            <svg
                className="h-8 w-8 text-red-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                />
            </svg>
        </div>
        <h2 className="text-lg md:text-xl font-semibold text-gray-800">
            Approval Failed
        </h2>
        <p className="text-gray-600 text-sm md:text-base">
            Something went wrong. Please try again or contact support.
        </p>
    </div>
)

const approvedMarkUp = (
    <div className="flex flex-col items-center space-y-4">
        <div className="bg-green-100 p-3 rounded-full">
            <svg
                className="h-8 w-8 text-green-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                />
            </svg>
        </div>
        <h2 className="text-lg md:text-xl font-semibold text-gray-800">
            Approval Successful
        </h2>
        <p className="text-gray-600 text-sm md:text-base">
            The credit limit request has been approved successfully.
        </p>
    </div>
)

const rejectedMarkUp = (
    <div className="flex flex-col items-center space-y-4">
        <div className="bg-red-100 p-3 rounded-full">
            <svg
                className="h-8 w-8 text-red-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                />
            </svg>
        </div>
        <h2 className="text-lg md:text-xl font-semibold text-gray-800">
            Approval Rejected
        </h2>
        <p className="text-gray-600 text-sm md:text-base">
            The credit limit request has been rejected.
        </p>
    </div>

)

const MessageComponent = ({ data }: any) => {
    const message = get(data, 'message')
    console.log(data)
    return (
        <div className="flex flex-col items-center space-y-4">
            <div className="bg-red-100 p-3 rounded-full">
                <svg
                    className="h-8 w-8 text-red-600"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                    />
                </svg>
            </div>
            <h2 className="text-lg md:text-xl font-semibold text-gray-800">
                Request Rejected
            </h2>
            <p className="text-gray-600 text-sm md:text-base text-center">
                {message}
            </p>
        </div>

    )
}