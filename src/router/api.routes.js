export const apiRoutes = {
  getLexEditList: '/api/get_lex_edit_list.php',
  putOPValues: '/api/put_op_value.php',
  getMainList: (id) => `/api/get_main_list.php?period=${id}`,
  putLexValues: '/api/put_lex_value.php',
  putNextPeriod:(id) => `/api/fill_new_period.php?period=${id}`,
  delPeriod:(id) => `/api/del_period.php?period=${id}`,
  resetPay:(id) => `/api/reset_pay.php?period=${id}`,
  recount:(id,onlyNew) => `/api/get_recount.php?period=${id}&new=${onlyNew}`,
  getPeriod: '/api/get_period.php',
  putLexCreate: '/api/put_lex_create.php',
  deleteToggle: '/api/toggle_lex.php'

}