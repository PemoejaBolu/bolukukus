import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import InputError from "@/Components/InputError"
import { Link } from "@inertiajs/react"

export function LoginForm({
  className,
  data,
  setData,
  processing,
  errors,
  canResetPassword,
  submit,
  ...props
}) {
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" onSubmit={submit}>
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Selamat Datang</h1>
                <p className="text-balance text-muted-foreground">
                  Masuk ke akun BOLU Organisation Anda
                </p>
              </div>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@contoh.com"
                  required
                  autoComplete="username"
                  autoFocus
                  value={data.email}
                  onChange={(e) => setData('email', e.target.value)}
                />
                <InputError message={errors.email} className="mt-1" />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  {canResetPassword && (
                    <Link
                      href={route('password.request')}
                      className="ml-auto text-sm underline-offset-2 hover:underline text-muted-foreground"
                    >
                      Lupa password?
                    </Link>
                  )}
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={data.password}
                  onChange={(e) => setData('password', e.target.value)}
                />
                <InputError message={errors.password} className="mt-1" />
              </Field>
              <Field>
                <Button type="submit" className="w-full" disabled={processing}>
                  {processing ? 'Memproses...' : 'Masuk'}
                </Button>
              </Field>
              <FieldDescription className="text-center">
                Belum punya akun?{" "}
                <Link href={route('register')} className="underline underline-offset-2 hover:text-primary">
                  Daftar
                </Link>
              </FieldDescription>
            </FieldGroup>
          </form>
          <div className="relative hidden bg-muted md:block">
            <img
              src="/Logo-BOLU_RBG.png"
              alt="BOLU Organisation"
              className="absolute inset-0 h-full w-full object-contain p-12 dark:brightness-[0.8]"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
