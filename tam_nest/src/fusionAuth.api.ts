export const FusionAuthTenantCreation = async (
  tenantId: string,
  tenantName: string,
  config: Record<string, string>,
) => {
  const tenantResponse = await fetch(
    `${config.fusionAuthBaseUrl}/api/tenant/${tenantId}`,
    {
      method: 'POST',
      headers: {
        Authorization: config.fusionAuthApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tenant: {
          id: tenantId,
          name: tenantName,
        },
      }),
    },
  );

  if (!tenantResponse.ok) {
    const errorText = await tenantResponse.text();
    throw errorText;
  }
};

export const FusionAuthTenantDeletion = async (
  tenantId: string,
  config: Record<string, string>,
) => {
  await fetch(`${config.fusionAuthBaseUrl}/api/tenant/${tenantId}`, {
    method: 'DELETE',
    headers: {
      Authorization: config.fusionAuthApiKey,
    },
  });
};

export const FusionAuthApplicationCreationWithRole = async (
  applicationId: string,
  tenantId: string,
  roles: any[],
  applicationName: string,
  config: Record<string, string>,
) => {
  const applicationResponse = await fetch(
    `${config.fusionAuthBaseUrl}/api/application/${applicationId}`,
    {
      method: 'POST',
      headers: {
        Authorization: config.fusionAuthApiKey,
        'Content-Type': 'application/json',
        'X-FusionAuth-TenantId': tenantId,
      },
      body: JSON.stringify({
        application: {
          id: applicationId,
          name: applicationName,
          roles,
          jwtConfiguration: {
            enabled: true,
            timeToLiveInSeconds:
              config.fusionauth_accessTokenExpiryTimeInSeconds,
            refreshTokenTimeToLiveInMinutes:
              config.fusionauth_refreshTokenExpiryTimeInMinutes,
            refreshTokenUsagePolicy: 'Reusable',
          },
          oauthConfiguration: {
            generateRefreshTokens: true,
            refreshTokenTimeToLiveInMinutes:
              config.fusionauth_refreshTokenExpiryTimeInMinutes,
            enabledGrants: ['password', 'refresh_token'],
            clientAuthenticationPolicy: 'NotRequired',
            clientSecret: null,
          },
        },
      }),
    },
  );

  if (!applicationResponse.ok) {
    const errorText = await applicationResponse.text();
    throw errorText;
  }

  const data = await applicationResponse.json();
  return data;
};

export const FusionAuthApplicationDeletion = async (
  applicationId: string,
  config: Record<string, string>,
) => {
  await fetch(
    `${config.fusionAuthBaseUrl}/api/application/${applicationId}?hardDelete=true`,
    {
      method: 'DELETE',
      headers: {
        Authorization: config.fusionAuthApiKey,
      },
    },
  );
};

export const FusionAutRoleCRUDAlongWithApp = async (
  applicationId: string,
  roleId: string,
  roleName: string,
  methodName: 'POST' | 'DELETE',
  config: Record<string, string>,
) => {
  const options: RequestInit = {
    method: methodName,
    headers: {
      Authorization: config.fusionAuthApiKey,
      'Content-Type': 'application/json',
    },
  };

  if (methodName !== 'DELETE') {
    options.body = JSON.stringify({
      role: { name: roleName },
    });
  }

  // API call
  const response = await fetch(
    `${config.fusionAuthBaseUrl}/api/application/${applicationId}/role/${roleId}`,
    options,
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`FusionAuth error: ${errorText}`);
  }
};

export const FusionAuthUserCreationWithAppAndRole = async (
  tenantId: string,
  userId: string,
  applicationId: string,
  firstName: string,
  lastName: string,
  userName: string,
  email: string,
  password: string,
  config: Record<string, any>,
  roles?: any[],
  mobile?: string | number,
) => {
  const userResponse = await fetch(
    `${config.fusionAuthBaseUrl}/api/user/registration/${userId}`,
    {
      method: 'POST',
      headers: {
        Authorization: config.fusionAuthApiKey,
        'Content-Type': 'application/json',
        'X-FusionAuth-TenantId': tenantId,
      },
      body: JSON.stringify({
        user: {
          firstName: firstName,
          lastName: lastName,
          username: userName,
          phoneNumber: mobile,
          email: email,
          password: password,
        },
        registration: {
          applicationId: applicationId,
          roles,
        },
      }),
    },
  );


  return userResponse.json();
};

export const FusionAuthUserDeletion = async (
  userId: string,
  config: Record<string, any>,
) => {
  await fetch(
    `${config.fusionAuthBaseUrl}/api/user/${userId}?hardDelete=true`,
    {
      method: 'DELETE',
      headers: {
        Authorization: config.fusionAuthApiKey,
      },
    },
  );
};

export const FusionAuthUserCreation = async (
  tenantId: string,
  userId: string,
  firstName: string,
  lastName: string,
  userName: string,
  email: string,
  password: string,
  methodName: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  config: Record<string, any>,
  mobile?: string | number,
) => {

   const userResponse = await fetch(
    `${config.fusionAuthBaseUrl}/api/user/${userId}`,
    {
      method: methodName,
      headers: {
        Authorization: config.fusionAuthApiKey,
        'Content-Type': 'application/json',
        'X-FusionAuth-TenantId': tenantId,
      },
      body: JSON.stringify({
        user: {
          firstName: firstName,
          lastName: lastName,
          username: userName,
          phoneNumber: mobile,
          email: email,
          password: methodName == 'PATCH' ? undefined : password,
        },
      }),
    },
  );


  return await userResponse.json();
};

export const FusionAuthUserApplicatonGet = async (
  tenantId: string,
  userId: string,
  applicationId: string,
  config: Record<string, any>,
) => {
  try {
    const userResponse = await fetch(
      `${config.fusionAuthBaseUrl}/api/user/registration/${userId}?applicationId=${applicationId}`,
      {
        method: 'GET',
        headers: {
          Authorization: config.fusionAuthApiKey,
          'Content-Type': 'application/json',
          'X-FusionAuth-TenantId': tenantId,
        },
      },
    );
    if (userResponse.status !== 200) {
      return {
        isNotExist: true,
      };
    }
    return await userResponse.json();
  } catch (err) {
    throw err;
  }
};

export const FusionAuthApplicatonAssign = async (
  tenantId: string,
  userId: string,
  applicationId: string,
  firstName: string,
  lastName: string,
  userName: string,
  email: string,
  methodName: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  config: Record<string, any>,
  roles?: any[],
  mobile?: string | number,
) => {
  try {
    const userResponse = await fetch(
      `${config.fusionAuthBaseUrl}/api/user/registration/${userId}`,
      {
        method: methodName,
        headers: {
          Authorization: config.fusionAuthApiKey,
          'Content-Type': 'application/json',
          'X-FusionAuth-TenantId': tenantId,
        },
        body: JSON.stringify({
          registration: {
            applicationId: applicationId,
            roles: roles,
          },
        }),
      },
    );

    if (!userResponse.ok) {
      const errorText = await userResponse.text();
      throw errorText;
    }
  } catch (err) {
    throw err;
  }
};

export const FusionAuthUserRoleCreation = async (
  tenantId: string,
  userId: string,
  applicationId: string,
  methodName: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  config: Record<string, string>,
  roles?: any[],
) => {
  const userResponse = await fetch(
    `${config.fusionAuthBaseUrl}/api/user/registration/${userId}`,
    {
      method: methodName,
      headers: {
        Authorization: config.fusionAuthApiKey,
        'Content-Type': 'application/json',
        'X-FusionAuth-TenantId': tenantId,
      },
      body: JSON.stringify({
        registration: {
          applicationId: applicationId,
          roles,
        },
        // registration:
        //applicationId && roles
        //? {
        //  applicationId: applicationId,
        //roles,
        //}
        //: undefined,
      }),
    },
  );

  if (!userResponse.ok) {
    const errorText = await userResponse.text();
    throw errorText;
  }
};

export const FusionAuthUserEdition = async (
  userId: string,
  firstName: string,
  lastName: string,
  config: Record<string, string>,
) => {
  const userResponse = await fetch(
    `${config.fusionAuthBaseUrl}/api/user/${userId}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: config.fusionAuthApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user: {
          firstName: firstName,
          lastName: lastName,
        },
      }),
    },
  );

  if (!userResponse.ok) {
    const errorText = await userResponse.text();
    throw errorText;
  }
};

export const FusionAuthIdentityProviderCreation = async (
  IDPName: string,
  clientId: string, //Github/Google Client ID
  clientSecret: string, //Github/Google Client Secret
  applicationId: string,
  config: Record<string, string>,
) => {
  const IDPResponse = await fetch(
    `${config.fusionAuthBaseUrl}/api/identity-provider`,
    {
      method: 'POST',
      headers: {
        Authorization: config.fusionAuthApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        identityProvider: {
          type: 'OpenIDConnect',
          enabled: true,
          name: IDPName,
          buttonText: IDPName.includes('Github') ? 'Github' : 'Google',
          buttonImageURL: IDPName.includes('Github')
            ? 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png'
            : 'https://www.gstatic.com/images/branding/product/1x/googleg_32dp.png',
          oauth2: {
            client_id: clientId,
            client_secret: clientSecret,
            scope: IDPName.includes('Github')
              ? 'read:user user:email'
              : 'openid email profile',
            authorization_endpoint: IDPName.includes('Github')
              ? 'https://github.com/login/oauth/authorize'
              : 'https://accounts.google.com/o/oauth2/v2/auth',
            token_endpoint: IDPName.includes('Github')
              ? 'https://github.com/login/oauth/access_token'
              : 'https://oauth2.googleapis.com/token',
            userinfo_endpoint: IDPName.includes('Github')
              ? 'https://api.github.com/user'
              : 'https://openidconnect.googleapis.com/v1/userinfo',
            uniqueIdClaim: IDPName.includes('Github') ? 'id' : 'sub',
          },
          applicationConfiguration: {
            [applicationId]: {
              enabled: true,
              createRegistration: true,
            },
          },
        },
      }),
    },
  );

  if (!IDPResponse.ok) {
    const errorText = await IDPResponse.text();
    throw errorText;
  }
};

export const FusionAuthIdentityProviderUpdation = async (
  identityProviderId: string,
  IDPName: string,
  clientId: string, //Github/Google Client ID
  clientSecret: string, //Github/Google Client Secret
  config: Record<string, string>,
) => {
  // Step 3: Send PUT with full updated object
  const updateRes = await fetch(
    `${config.fusionAuthBaseUrl}/api/identity-provider/${identityProviderId}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: config.fusionAuthApiKey,
      },
      body: JSON.stringify({
        identityProvider: {
          name: IDPName,
          oauth2: {
            client_id: clientId,
            client_secret: clientSecret,
          },
        },
      }),
    },
  );

  if (!updateRes.ok) {
    const err = await updateRes.text();
    throw new Error(`Failed to update IDP: ${err}`);
  }
};

export const FusionAuthUserGet = async (
  userId: string,
  config: Record<string, string>,
) => {
  const userResponse = await fetch(
    `${config.fusionAuthBaseUrl}/api/user/${userId}`,
    {
      method: 'GET',
      headers: {
        Authorization: config.fusionAuthApiKey,
        'Content-Type': 'application/json',
      },
    },
  );

  if (!userResponse.ok) {
    const errorText = await userResponse.text();
    throw errorText;
  }
  const data = await userResponse.json();
  return data;
};

export const FusionAuthGetTenantList = async (
  config: Record<string, string>,
) => {
  const tenantListResponse = await fetch(
    config.name ?
      `${config.fusionAuthBaseUrl}/api/tenant/search?name=${config.name}`
      : `${config.fusionAuthBaseUrl}/api/tenant/search`,
    {
      method: 'GET',
      headers: {
        Authorization: config.fusionAuthApiKey,
        'Content-Type': 'application/json',
      },
    },
  );

  if (!tenantListResponse.ok) {
    const errorText = await tenantListResponse.text();
    throw errorText;
  }
  const val = await tenantListResponse.json();
  return val?.tenants ?? [];
};

export const FusionAuthGetApplicationList = async (
  tenantId:string,
  config: Record<string, string>,
) => {
  const applicationListResponse = await fetch(
    `${config.fusionAuthBaseUrl}/api/application/search`,
    {
      method: 'GET',
      headers: {
        Authorization: config.fusionAuthApiKey,
        'Content-Type': 'application/json',
        'X-FusionAuth-TenantId' : tenantId
      },
    },
  );

  if (!applicationListResponse.ok) {
    const errorText = await applicationListResponse.text();
    throw errorText;
  }
  const val = await applicationListResponse.json();
  return val?.applications ?? [];
};
