import { request } from '@octokit/request'
import * as openpgp from 'openpgp'

/** Whether the user added this public key to their GitHub account. The list is public, so it needs no extra scope. */
export async function isKeyOnGithub(
  token: string,
  login: string,
  publicKey: string
): Promise<boolean> {
  const key = await openpgp.readKey({ armoredKey: publicKey })
  const keyId = key.getKeyID().toHex().toUpperCase()
  const { data } = await request('GET /users/{username}/gpg_keys', {
    username: login,
    per_page: 100,
    headers: { authorization: `token ${token}` }
  })
  return data.some(added => added.key_id === keyId)
}
