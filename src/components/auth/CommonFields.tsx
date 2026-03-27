"use client";

import React from "react";
import { Controller, type Control } from "react-hook-form";

type CommonFieldsProps = {
  register: any;
  control: Control<any>;
  errors: any;

  // ✅ hide toggles
  hideUsername?: boolean;
  hideEmail?: boolean;
  hidePasswords?: boolean;
  hideAgreeToTerms?: boolean;
  hidePhoneAddressAgeBirthdate?: boolean;

  // ✅ allow parent to control input type (for eye toggle)
  passwordInputType?: "password" | "text";
  confirmPasswordInputType?: "password" | "text";

  // ✅ optional render slot for custom actions/icons beside password fields
  passwordRight?: React.ReactNode;
  confirmPasswordRight?: React.ReactNode;
};

export function CommonFields({
  register,
  control,
  errors,

  hideUsername = false,
  hideEmail = false,
  hidePasswords = false,
  hideAgreeToTerms = false,
  hidePhoneAddressAgeBirthdate = false,

  passwordInputType = "password",
  confirmPasswordInputType = "password",

  passwordRight,
  confirmPasswordRight,
}: CommonFieldsProps) {
  return (
    <div className="space-y-4">
      {/* Username */}
      {!hideUsername && (
        <div>
          <label htmlFor="username" className="text-sm font-medium">
            Username
          </label>
          <input
            id="username"
            className="w-full border rounded-md px-3 py-2"
            {...register("username")}
          />
          {errors.username && (
            <p className="text-sm text-red-500">{errors.username.message}</p>
          )}
        </div>
      )}

      {/* Email */}
      {!hideEmail && (
        <div>
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="w-full border rounded-md px-3 py-2"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>
      )}

      {/* Phone/Address/Age/Birthdate */}
      {!hidePhoneAddressAgeBirthdate && (
        <>
          <div>
            <label htmlFor="phone_no" className="text-sm font-medium">
              Contact Number
            </label>
            <input
              id="phone_no"
              type="tel"
              className="w-full border rounded-md px-3 py-2"
              {...register("phone_no")}
            />
            {errors.phone_no && (
              <p className="text-sm text-red-500">{errors.phone_no.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="address" className="text-sm font-medium">
              Address
            </label>
            <input
              id="address"
              className="w-full border rounded-md px-3 py-2"
              {...register("address")}
            />
            {errors.address && (
              <p className="text-sm text-red-500">{errors.address.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="age" className="text-sm font-medium">
              Age
            </label>
            <input
              id="age"
              type="number"
              className="w-full border rounded-md px-3 py-2"
              {...register("age")}
            />
            {errors.age && (
              <p className="text-sm text-red-500">{errors.age.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="birth_date" className="text-sm font-medium">
              Birthday
            </label>

            <Controller
              control={control}
              name="birth_date"
              render={({ field }) => (
                <input
                  id="birth_date"
                  type="date"
                  className="w-full border rounded-md px-3 py-2"
                  value={
                    field.value instanceof Date && !isNaN(field.value.getTime())
                      ? field.value.toISOString().slice(0, 10)
                      : ""
                  }
                  onChange={(e) => {
                    const v = e.target.value;
                    field.onChange(v ? new Date(v + "T00:00:00") : undefined);
                  }}
                  aria-label="Birthday"
                />
              )}
            />

            {errors.birth_date && (
              <p className="text-sm text-red-500">{errors.birth_date.message}</p>
            )}
          </div>
        </>
      )}

      {/* Passwords */}
      {!hidePasswords && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>

            <div className="flex items-center gap-2 w-full border rounded-md px-3 py-2">
              <input
                id="password"
                type={passwordInputType}
                className="w-full outline-none bg-transparent"
                {...register("password")}
              />
              {passwordRight}
            </div>

            {errors.password && (
              <p className="text-sm text-red-500">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="text-sm font-medium">
              Confirm
            </label>

            <div className="flex items-center gap-2 w-full border rounded-md px-3 py-2">
              <input
                id="confirmPassword"
                type={confirmPasswordInputType}
                className="w-full outline-none bg-transparent"
                {...register("confirmPassword")}
              />
              {confirmPasswordRight}
            </div>

            {errors.confirmPassword && (
              <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>
      )}

      {/* Agree to terms */}
      {!hideAgreeToTerms && (
        <>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register("agreeToTerms")} />
            I agree to the terms
          </label>
          {errors.agreeToTerms && (
            <p className="text-sm text-red-500">{errors.agreeToTerms.message}</p>
          )}
        </>
      )}
    </div>
  );
}