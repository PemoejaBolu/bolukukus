import { LoginForm } from "@/Components/login-form";
import { Head, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Log in" />

            <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
                {status && (
                    <div className="mb-4 w-full max-w-sm md:max-w-4xl rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-4 py-3 text-sm font-medium text-green-600 dark:text-green-400">
                        {status}
                    </div>
                )}
                <div className="w-full max-w-sm md:max-w-4xl">
                    <LoginForm
                        data={data}
                        setData={setData}
                        processing={processing}
                        errors={errors}
                        canResetPassword={canResetPassword}
                        submit={submit}
                    />
                </div>
            </div>
        </>
    );
}
