import SystemPaymentListPage from "./payment-components/SystemPaymentListPage";

const SystemPaymentFraction = () => {

    return (
        <>
            <div className="space-y-3">
                <div>
                    <h3 className="text-lg font-medium">FMS Billing and Payments</h3>
                    <p className="text-sm text-muted-foreground">
                        Manage your payments efficiently here.
                    </p>
                </div>

                <div className="flex gap-3">
                    <p className="text-sm">
                        Outstanding balance
                    </p>

                    <p className="text-sm">
                        LKR 0.00
                    </p>
                </div>

                <SystemPaymentListPage />
            </div>
        </>
    );
};

export default SystemPaymentFraction;